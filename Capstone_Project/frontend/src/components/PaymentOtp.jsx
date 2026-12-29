import React, { useCallback, useEffect, useRef, useState } from 'react';
import { maskDestination } from '../context/StoreContext.jsx';
import { Icon } from './ui.jsx';
import { OtpBoxes } from './Otp.jsx';
import { formatINR } from '../data/catalog.js';

const MAX_ATTEMPTS = 5;
const RESEND_SECONDS = 60;

/**
 * Bank-style payment OTP step for UPI / Card checkout.
 *
 * The first OTP is requested by Checkout before this screen is shown and
 * passed in as `initialResult`; switching channel or resending requests a
 * fresh OTP through `onRequest(channel, destination)`. Verification goes
 * through `onVerify(verificationId, otp)`; only a verified OTP calls
 * `onVerified(verificationId)`, which is when Checkout places the order and
 * records the payment — a wrong OTP never places an order or a payment.
 *
 * Props:
 *   amount, methodLabel            payable amount + "UPI" / "Credit / Debit Card"
 *   destinations                   [{ channel:'EMAIL'|'PHONE', destination }]
 *   initialChannel, initialResult  first OTP already sent by Checkout
 *   onRequest(channel, destination) -> { ok, verificationId, maskedDestination,
 *                                        otpMode, displayOtp, message,
 *                                        expiresInMinutes, localOnly, error }
 *   onVerify(verificationId, otp)   -> { ok, error, retryable }
 *   onVerified(verificationId)      parent finalises order + payment
 *   onBack()                        back to payment options (nothing placed)
 *   finalising                      parent is placing the order after verify
 */
export default function PaymentOtp({
  amount, methodLabel, destinations = [], initialChannel, initialResult,
  onRequest, onVerify, onVerified, onBack, finalising = false,
}) {
  const [channel, setChannel] = useState(initialChannel || destinations[0]?.channel || 'EMAIL');
  const [result, setResult] = useState(initialResult || null);
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false); // verifying
  const [requesting, setRequesting] = useState(false); // sending / resending
  const [attempts, setAttempts] = useState(0);
  const [countdown, setCountdown] = useState(RESEND_SECONDS);
  const [expiryLeft, setExpiryLeft] = useState(() => (initialResult?.expiresInMinutes || 5) * 60);
  const [shake, setShake] = useState(0);
  const [focusSignal, setFocusSignal] = useState(0);
  const [verified, setVerified] = useState(false);
  const lastSubmitted = useRef('');

  const destinationFor = useCallback(
    (ch) => destinations.find((d) => d.channel === ch)?.destination || '',
    [destinations],
  );
  const masked = result?.maskedDestination || maskDestination(channel, destinationFor(channel));
  const destWord = channel === 'PHONE' ? 'phone' : 'email';
  const expired = expiryLeft <= 0;
  const locked = attempts >= MAX_ATTEMPTS;
  const showCode = !!result?.displayOtp;
  const canResend = !requesting && !busy && !finalising && !verified
    && (countdown <= 0 || expired || locked);

  // Resend timer + OTP validity timer, ticking together once a second.
  useEffect(() => {
    const t = setInterval(() => {
      setCountdown((c) => Math.max(0, c - 1));
      setExpiryLeft((c) => Math.max(0, c - 1));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const applyResult = useCallback((r, ch) => {
    setResult(r);
    setChannel(ch);
    setDigits(['', '', '', '', '', '']);
    setAttempts(0);
    setError('');
    setCountdown(RESEND_SECONDS);
    setExpiryLeft((r.expiresInMinutes || 5) * 60);
    lastSubmitted.current = '';
    setFocusSignal((n) => n + 1);
  }, []);

  const requestNew = useCallback(async (ch) => {
    if (requesting || busy || finalising || verified) return;
    setRequesting(true); setError('');
    const r = await onRequest(ch, destinationFor(ch));
    setRequesting(false);
    if (r?.ok) applyResult(r, ch);
    else setError(r?.error || 'Could not send the payment OTP. Please try again.');
  }, [requesting, busy, finalising, verified, onRequest, destinationFor, applyResult]);

  const submitOtp = useCallback(async (otp) => {
    if (otp.length !== 6 || busy || requesting || finalising || verified) return;
    if (!result?.verificationId) { setError('Please request a new OTP to continue.'); return; }
    if (expired) { setError('This OTP has expired. Please resend a new OTP.'); return; }
    if (locked) { setError('Too many incorrect attempts. Please resend a new OTP.'); return; }
    lastSubmitted.current = otp;
    setBusy(true); setError('');
    const r = await onVerify(result.verificationId, otp);
    setBusy(false);
    if (r?.ok) {
      setVerified(true);
      onVerified?.(result.verificationId);
      return;
    }
    lastSubmitted.current = '';
    if (r?.retryable) {
      // Connection problem, not a wrong OTP: keep the digits so the same
      // code can be retried, and do not count it as an attempt.
      setError(r.error || 'Connection lost. Please check your connection and try again.');
      return;
    }
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setDigits(['', '', '', '', '', '']);
    setShake((n) => n + 1);
    const remaining = MAX_ATTEMPTS - nextAttempts;
    const base = r?.error || 'Incorrect OTP. Please check the 6-digit code and try again.';
    setError(remaining > 0
      ? `${base} ${remaining} attempt${remaining === 1 ? '' : 's'} remaining. Your payment has not been placed.`
      : `${base} Too many incorrect attempts — please resend a new OTP. Your payment has not been placed.`);
  }, [busy, requesting, finalising, verified, result, expired, locked, attempts, onVerify, onVerified]);

  // Auto-verify as soon as all 6 digits are in (typing or paste).
  const joined = digits.join('');
  useEffect(() => {
    if (joined.length === 6 && joined !== lastSubmitted.current) submitOtp(joined);
  }, [joined, submitOtp]);

  const submit = (e) => {
    e.preventDefault();
    if (joined.length !== 6) { setError('Please enter the complete 6-digit OTP.'); return; }
    submitOtp(joined);
  };

  const expiryText = `${Math.floor(expiryLeft / 60)}:${String(expiryLeft % 60).padStart(2, '0')}`;

  return (
    <div className="otp-screen payment-otp">
      <div className="empty-icon otp-icon"><Icon name="shield" size={32} strokeWidth={1.5} /></div>
      <h1>Payment Verification</h1>
      <p className="muted">
        Enter the one-time password (OTP) sent to your {destWord} <b>{masked}</b> to
        authorise this payment.
      </p>

      <div className="pay-otp-summary" aria-label="Payment summary">
        <div><span>Payable amount</span><b>{formatINR(amount)}</b></div>
        <div><span>Payment method</span><b>{methodLabel}</b></div>
        <div><span>OTP sent to</span><b>{masked}</b></div>
        <div>
          <span>OTP valid for</span>
          <b className={expired ? 'danger-text' : ''}>{expired ? 'Expired' : expiryText}</b>
        </div>
      </div>

      {destinations.length > 1 && (
        <div className="channel-cards pay-otp-channels" role="radiogroup" aria-label="Send OTP to">
          {destinations.map(({ channel: ch, destination }) => (
            <button
              key={ch} type="button" role="radio" aria-checked={channel === ch}
              className={channel === ch ? 'role-card on' : 'role-card'}
              disabled={requesting || busy || finalising || verified || channel === ch}
              onClick={() => requestNew(ch)}
            >
              <span className="role-icon"><Icon name={ch === 'PHONE' ? 'phone' : 'mail'} size={24} strokeWidth={1.6} /></span>
              <b>{ch === 'PHONE' ? 'Phone OTP' : 'Email OTP'}</b>
              <small>{maskDestination(ch, destination)}</small>
            </button>
          ))}
        </div>
      )}

      {requesting ? (
        <p className="otp-sent-banner"><Icon name="clock" size={18} /><span>Sending OTP to your {destWord} {masked}…</span></p>
      ) : showCode ? (
        <p className="otp-code-banner">
          Your payment OTP is <b>{result.displayOtp}</b>
          <span>
            {result.localOnly
              ? 'The OTP delivery service is unavailable right now, so the code is shown here to complete this checkout.'
              : `${channel === 'PHONE' ? 'SMS' : 'Email'} delivery is not configured on the server yet, so the code is shown here.`}
          </span>
        </p>
      ) : (
        <p className="otp-sent-banner">
          <Icon name="checkCircle" size={18} />
          <span>{result?.message || `OTP sent to your ${destWord} ${masked}. Please check your ${channel === 'PHONE' ? 'SMS inbox' : 'inbox (and spam folder)'}.`}</span>
        </p>
      )}

      <form onSubmit={submit}>
        <OtpBoxes
          digits={digits} setDigits={setDigits} shake={shake} focusSignal={focusSignal}
          disabled={busy || requesting || finalising || verified || expired || locked}
        />
        {attempts > 0 && !locked && !verified && (
          <p className="muted small pay-otp-attempts">
            {attempts} incorrect attempt{attempts === 1 ? '' : 's'} · {MAX_ATTEMPTS - attempts} remaining
          </p>
        )}
        {error && <p className="error-box"><Icon name="alert" size={17} /><span>{error}</span></p>}
        {verified || finalising ? (
          <p className="otp-sent-banner"><Icon name="checkCircle" size={18} /><span>OTP verified. Completing your payment and placing your order…</span></p>
        ) : (
          <button
            className="btn btn-buy big full" type="submit"
            disabled={busy || requesting || joined.length !== 6 || expired || locked}
          >
            {busy ? 'Verifying OTP…' : `Verify OTP & Pay ${formatINR(amount)}`}
          </button>
        )}
      </form>

      <p className="otp-resend">
        Didn’t receive it?{' '}
        {canResend
          ? <button type="button" className="link" onClick={() => requestNew(channel)}>Resend OTP</button>
          : <span className="muted">Resend OTP in {countdown}s</span>}
      </p>

      <p className="pay-otp-warning">
        <Icon name="lock" size={15} />
        <span>Do not share this OTP with anyone. ShopKart will never ask for your OTP over phone, email or chat.</span>
      </p>

      {onBack && !verified && !finalising && (
        <button type="button" className="link" onClick={onBack} disabled={busy || requesting}>
          <Icon name="chevronLeft" size={15} /> Back to payment options
        </button>
      )}
      <p className="muted small">Your order is placed only after the OTP is verified. Going back will not charge you.</p>
    </div>
  );
}

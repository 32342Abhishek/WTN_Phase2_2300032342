import React, { useCallback, useEffect, useRef, useState } from 'react';
import { maskDestination, useStore } from '../context/StoreContext.jsx';
import { Icon } from './ui.jsx';

/**
 * Shared 6-box OTP input used by the auth OTP screen and the checkout
 * payment OTP screen. Handles typing, paste-to-fill, backspace-to-previous
 * and arrow-key navigation. `shake` (a counter) replays the error shake and
 * refocuses the first box whenever it changes to a new non-zero value.
 */
export function OtpBoxes({ digits, setDigits, shake = 0, disabled = false, focusSignal = 0 }) {
  const inputs = useRef([]);

  useEffect(() => { inputs.current[0]?.focus(); }, []);
  useEffect(() => { if (shake) inputs.current[0]?.focus(); }, [shake]);
  useEffect(() => { if (focusSignal) inputs.current[0]?.focus(); }, [focusSignal]);

  const setDigit = (i, v) => {
    const d = v.replace(/\D/g, '');
    if (!d) { setDigits((prev) => prev.map((x, j) => (j === i ? '' : x))); return; }
    // Typing/pasting multiple digits fills forward from this box.
    setDigits((prev) => {
      const next = [...prev];
      d.slice(0, 6 - i).split('').forEach((ch2, k) => { next[i + k] = ch2; });
      return next;
    });
    inputs.current[Math.min(5, i + d.length)]?.focus();
  };

  const onKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      e.preventDefault();
      setDigits((prev) => prev.map((x, j) => (j === i - 1 ? '' : x)));
      inputs.current[i - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && i > 0) inputs.current[i - 1]?.focus();
    if (e.key === 'ArrowRight' && i < 5) inputs.current[i + 1]?.focus();
  };

  const onPaste = (e) => {
    e.preventDefault();
    const text = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!text) return;
    setDigits(text.padEnd(6, ' ').split('').map((c) => (c === ' ' ? '' : c)));
    inputs.current[Math.min(5, text.length)]?.focus();
  };

  return (
    <div className={`otp-boxes ${shake ? 'shake' : ''}`} key={shake} onPaste={onPaste}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => { inputs.current[i] = el; }}
          className={`otp-box ${d ? 'filled' : ''}`}
          value={d}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`OTP digit ${i + 1}`}
          onChange={(e) => setDigit(i, e.target.value)}
          onKeyDown={(e) => onKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
}

/**
 * Reusable 6-box OTP verification screen for EMAIL and PHONE channels.
 * Props: channel ('EMAIL'|'PHONE'), identifier (email or 10-digit phone),
 * purpose ('REGISTER'|'LOGIN'), maskedDestination, otpMode ('real'|'local'),
 * displayOtp (only when email/SMS delivery is not configured on the server),
 * localOnly, message, onSuccess(user), onBack() / onChangeDestination().
 * Verify/resend go through StoreContext.
 */
export default function OtpScreen({
  channel = 'EMAIL', identifier, email, phone, purpose = 'REGISTER',
  maskedDestination: initialMasked, otpMode: initialMode = null,
  displayOtp: initialDisplayOtp = null, localOnly: initialLocalOnly = false,
  message: initialMessage = null, onSuccess, onBack, onChangeDestination,
}) {
  const { verifyOtp, requestOtp } = useStore();
  const ch = channel === 'PHONE' ? 'PHONE' : 'EMAIL';
  const idf = identifier || (ch === 'PHONE' ? phone : email) || '';
  const destWord = ch === 'PHONE' ? 'phone' : 'email';
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [displayOtp, setDisplayOtp] = useState(initialDisplayOtp);
  const [otpMode, setOtpMode] = useState(initialMode || (initialDisplayOtp ? 'local' : 'real'));
  const [masked, setMasked] = useState(initialMasked || maskDestination(ch, idf));
  const [message, setMessage] = useState(initialMessage);
  const [localOnly, setLocalOnly] = useState(initialLocalOnly);
  const [countdown, setCountdown] = useState(60);
  const [shake, setShake] = useState(0);
  const lastSubmitted = useRef('');

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const submitOtp = useCallback(async (otp) => {
    if (otp.length !== 6 || busy) return;
    lastSubmitted.current = otp;
    setBusy(true); setError('');
    const r = await verifyOtp({ channel: ch, identifier: idf, otp, purpose });
    setBusy(false);
    if (r.ok) onSuccess?.(r.user);
    else {
      setError(r.error || 'Invalid or expired OTP. Please try again.');
      setShake((n) => n + 1);
      setDigits(['', '', '', '', '', '']);
      lastSubmitted.current = '';
    }
  }, [busy, ch, idf, purpose, verifyOtp, onSuccess]);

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

  const resend = async () => {
    if (countdown > 0 || busy) return;
    setBusy(true); setError('');
    const r = await requestOtp({ channel: ch, identifier: idf, purpose });
    setBusy(false);
    if (r.ok) {
      setDisplayOtp(r.displayOtp || null);
      setOtpMode(r.otpMode || (r.displayOtp ? 'local' : 'real'));
      setMasked(r.maskedDestination || maskDestination(ch, idf));
      setMessage(r.message || null);
      setLocalOnly(!!r.localOnly);
      setCountdown(60);
      setDigits(['', '', '', '', '', '']);
      lastSubmitted.current = '';
    } else setError(r.error || 'Could not resend OTP. Please try again.');
  };

  const changeDest = onChangeDestination || onBack;
  const showCode = otpMode === 'local' || !!displayOtp || localOnly;

  return (
    <div className="otp-screen">
      <div className="empty-icon otp-icon"><Icon name={ch === 'PHONE' ? 'phone' : 'mail'} size={32} strokeWidth={1.5} /></div>
      <h1>{purpose === 'LOGIN' ? 'Login with OTP' : `Verify your ${destWord}`}</h1>
      <p className="muted">
        OTP sent to your {destWord} <b>{masked}</b>. It is valid for 5 minutes.
      </p>
      {showCode && displayOtp ? (
        <p className="otp-code-banner">
          Your OTP is <b>{displayOtp}</b>
          <span>{ch === 'PHONE' ? 'SMS' : 'Email'} delivery is not configured on the server yet, so the code is shown here.</span>
        </p>
      ) : (
        <p className="otp-sent-banner">
          <Icon name="checkCircle" size={18} />
          <span>{message || `OTP sent to your ${destWord} ${masked}. Please check your ${ch === 'PHONE' ? 'SMS inbox' : 'inbox (and spam folder)'}.`}</span>
        </p>
      )}
      <form onSubmit={submit}>
        <OtpBoxes digits={digits} setDigits={setDigits} shake={shake} disabled={busy} />
        {error && <p className="error-box"><Icon name="alert" size={17} /><span>{error}</span></p>}
        <button className="btn btn-buy big full" disabled={busy || joined.length !== 6}>
          {busy ? 'Verifying…' : 'Verify OTP'}
        </button>
      </form>
      <p className="otp-resend">
        Didn’t receive it?{' '}
        {countdown > 0
          ? <span className="muted">Resend OTP in {countdown}s</span>
          : <button type="button" className="link" onClick={resend} disabled={busy}>Resend OTP</button>}
      </p>
      {changeDest && (
        <button type="button" className="link" onClick={changeDest}>
          <Icon name="chevronLeft" size={15} /> Change {destWord}
        </button>
      )}
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';

/**
 * Reusable 6-box OTP verification screen.
 * Props: email, purpose ('REGISTER' | 'LOGIN'), demoOtp (string|null),
 *        offline (bool — label the demo banner as offline demo),
 *        onSuccess(user), onBack()
 * Verify/resend go through StoreContext, which talks to the backend when it
 * is reachable and falls back to a locally generated demo OTP when it is not.
 */
export default function OtpScreen({ email, purpose = 'REGISTER', demoOtp: initialDemoOtp = null, offline: initialOffline = false, onSuccess, onBack }) {
  const { verifyOtp, resendOtp } = useStore();
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [demoOtp, setDemoOtp] = useState(initialDemoOtp);
  const [offline, setOffline] = useState(initialOffline);
  const [countdown, setCountdown] = useState(60);
  const inputs = useRef([]);

  useEffect(() => { inputs.current[0]?.focus(); }, []);
  useEffect(() => {
    if (countdown <= 0) return undefined;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const setDigit = (i, v) => {
    const d = v.replace(/\D/g, '');
    if (!d) { setDigits((prev) => prev.map((x, j) => (j === i ? '' : x))); return; }
    // Typing/pasting multiple digits fills forward from this box.
    setDigits((prev) => {
      const next = [...prev];
      d.slice(0, 6 - i).split('').forEach((ch, k) => { next[i + k] = ch; });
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

  const submit = async (e) => {
    e.preventDefault();
    const otp = digits.join('');
    if (otp.length !== 6) { setError('Please enter the complete 6-digit OTP.'); return; }
    setBusy(true); setError('');
    const r = await verifyOtp({ email, otp, purpose });
    setBusy(false);
    if (r.ok) onSuccess?.(r.user);
    else { setError(r.error || 'Invalid or expired OTP. Please try again.'); setDigits(['', '', '', '', '', '']); inputs.current[0]?.focus(); }
  };

  const resend = async () => {
    if (countdown > 0) return;
    setBusy(true); setError('');
    const r = await resendOtp({ email, purpose });
    setBusy(false);
    if (r.ok) {
      setDemoOtp(r.demoOtp || null);
      setOffline(!!r.offline);
      setCountdown(60);
      setDigits(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } else setError(r.error || 'Could not resend OTP. Please try again.');
  };

  return (
    <div className="otp-screen">
      <div className="empty-icon">📩</div>
      <h1>{purpose === 'LOGIN' ? 'Login with OTP' : 'Verify your email'}</h1>
      <p className="muted">We sent a 6-digit OTP to <b>{email}</b>. It is valid for 5 minutes.</p>
      {demoOtp && (
        <p className="demo-otp-banner">
          {offline ? 'Offline demo mode' : 'Demo mode'}: your OTP is <b>{demoOtp}</b> — configure SMTP in backend for real email OTP.
        </p>
      )}
      <form onSubmit={submit}>
        <div className="otp-boxes" onPaste={onPaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => { inputs.current[i] = el; }}
              className="otp-box"
              value={d}
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              aria-label={`OTP digit ${i + 1}`}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)}
              onFocus={(e) => e.target.select()}
            />
          ))}
        </div>
        {error && <p className="error-box">⚠️ {error}</p>}
        <button className="btn btn-buy big full" disabled={busy || digits.join('').length !== 6}>
          {busy ? 'Verifying…' : 'Verify OTP'}
        </button>
      </form>
      <p className="otp-resend">
        Didn’t receive it?{' '}
        {countdown > 0
          ? <span className="muted">Resend OTP in {countdown}s</span>
          : <button type="button" className="link" onClick={resend} disabled={busy}>Resend OTP</button>}
      </p>
      {onBack && <button type="button" className="link" onClick={onBack}>← Back</button>}
    </div>
  );
}

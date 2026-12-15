import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, RefreshCw, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck, LockKeyhole } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Feedback';
import { supabase } from '@/lib/supabase';

const RESEND_COOLDOWN_SECONDS = 60;
// Supabase Auth is configured to issue 6-digit email OTP tokens (Dashboard setting).
const OTP_LENGTH = 6;

function maskEmail(email: string): string {
  const at = email.indexOf('@');
  if (at <= 0) return email;
  const local = email.slice(0, at);
  const domain = email.slice(at);
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${'•'.repeat(5)}${domain}`;
}

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const stateEmail = (location.state as { email?: string } | null)?.email || '';
  const [email, setEmail] = useState(stateEmail);
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSent, setResendSent] = useState(false);
  const [resendError, setResendError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  const code = useMemo(() => digits.join(''), [digits]);

  // If a verified session already exists (e.g. user confirmed via the email
  // link in this browser), go straight to the dashboard.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user?.email_confirmed_at) navigateRef.current('/dashboard', { replace: true });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (event === 'SIGNED_IN' && newSession?.user?.email_confirmed_at) {
        navigateRef.current('/dashboard', { replace: true });
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => (c <= 1 ? 0 : c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const focusAt = (i: number) => inputsRef.current[Math.max(0, Math.min(OTP_LENGTH - 1, i))]?.focus();

  const setDigit = (i: number, value: string) => {
    setDigits((prev) => {
      const next = [...prev];
      next[i] = value;
      return next;
    });
  };

  const handleChange = (i: number, raw: string) => {
    setOtpError('');
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      setDigit(i, '');
      return;
    }
    if (cleaned.length > 1) {
      // Multiple characters (paste or fast typing): distribute from this box.
      const next = [...digits];
      for (let k = 0; k < cleaned.length && i + k < OTP_LENGTH; k++) next[i + k] = cleaned[k];
      setDigits(next);
      focusAt(i + cleaned.length);
      return;
    }
    setDigit(i, cleaned);
    if (i < OTP_LENGTH - 1) focusAt(i + 1);
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[i]) {
        setDigit(i, '');
      } else if (i > 0) {
        setDigit(i - 1, '');
        focusAt(i - 1);
      }
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' && i > 0) {
      focusAt(i - 1);
      e.preventDefault();
    } else if (e.key === 'ArrowRight' && i < OTP_LENGTH - 1) {
      focusAt(i + 1);
      e.preventDefault();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((ch, k) => { next[k] = ch; });
    setDigits(next);
    focusAt(pasted.length);
  };

  const handleVerify = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setOtpError('');
    if (!email.trim()) {
      setOtpError('Enter your email address first.');
      return;
    }
    if (code.length !== OTP_LENGTH || digits.some((d) => !d)) {
      setOtpError(`Enter all ${OTP_LENGTH} digits of the code.`);
      return;
    }
    setVerifying(true);
    const { data, error: verifyError } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code,
      type: 'signup',
    });
    setVerifying(false);

    if (verifyError) {
      const msg = verifyError.message.toLowerCase();
      if (msg.includes('expired') || verifyError.status === 403) {
        setOtpError('This code has expired. Request a new one below.');
      } else if (msg.includes('invalid') || verifyError.status === 400) {
        setOtpError('Invalid code. Please check the 6 digits and try again.');
      } else {
        setOtpError(verifyError.message);
      }
      return;
    }
    if (data.session?.user?.email_confirmed_at) {
      setVerified(true);
      setTimeout(() => navigateRef.current('/dashboard', { replace: true }), 1200);
    } else {
      setOtpError('Verification could not be completed. Please try again.');
    }
  };

  const handleResend = async () => {
    setResendError('');
    setResendSent(false);
    if (!email.trim()) {
      setResendError('Enter your email address first.');
      return;
    }
    setResendLoading(true);
    const { error: resendErr } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
    });
    setResendLoading(false);
    if (resendErr) {
      setResendError(resendErr.message);
      return;
    }
    setResendSent(true);
    setCooldown(RESEND_COOLDOWN_SECONDS);
    setDigits(Array(OTP_LENGTH).fill(''));
    focusAt(0);
  };

  return (
    <AuthLayout title="Verify Your Email" subtitle="One quick step left — enter the code we emailed you.">
      <div className="space-y-5">
        <div className="flex flex-col items-center rounded-2xl bg-ink-800/60 p-6 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-600/20">
            <Mail className="h-7 w-7 text-brand-400" />
          </div>
          {email ? (
            <>
              <p className="mt-4 text-sm text-ink-400">We sent a 6-digit code to</p>
              <p className="mt-1 font-mono text-sm font-semibold text-white">{maskEmail(email)}</p>
            </>
          ) : (
            <p className="mt-4 text-sm text-ink-400">
              We sent a 6-digit code to your email address. Enter it below to verify your account.
            </p>
          )}
          <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-400">
            <ShieldCheck className="h-3.5 w-3.5 text-accent-400" />
            The code expires shortly — request a new one if it expires.
          </p>
        </div>

        {!email && (
          <Input
            label="Your email"
            type="email"
            name="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        )}

        {verified ? (
          <div className="flex flex-col items-center rounded-2xl bg-success-500/10 p-6 text-center">
            <CheckCircle2 className="h-10 w-10 text-success-400" />
            <p className="mt-3 font-semibold text-white">Email verified!</p>
            <p className="mt-1 text-sm text-ink-400">Taking you to your dashboard...</p>
          </div>
        ) : (
          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="label">Verification code</label>
              <div className="mt-2 flex justify-between gap-2" onPaste={handlePaste}>
                {digits.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => { inputsRef.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={OTP_LENGTH}
                    value={digit}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    aria-label={`Digit ${i + 1} of ${OTP_LENGTH}`}
                    className="h-12 w-full min-w-0 rounded-xl border border-ink-200 bg-ink-800/50 text-center text-lg font-bold text-white transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                  />
                ))}
              </div>
            </div>

            {otpError && (
              <div className="flex items-start gap-2 rounded-xl bg-danger-500/10 p-3 text-sm text-danger-400">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {otpError}
              </div>
            )}

            <Button type="submit" fullWidth size="lg" disabled={verifying}>
              {verifying ? (
                <Spinner size="sm" />
              ) : (
                <><LockKeyhole className="h-4 w-4" /> Verify Email</>
              )}
            </Button>
          </form>
        )}

        {!verified && (
          <>
            {resendSent && (
              <div className="flex items-center gap-2 rounded-xl bg-accent-400/10 p-3 text-sm text-accent-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                New code sent! Check your inbox.
              </div>
            )}
            {resendError && (
              <div className="flex items-center gap-2 rounded-xl bg-danger-500/10 p-3 text-sm text-danger-400">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {resendError}
              </div>
            )}
            <Button onClick={handleResend} variant="secondary" fullWidth disabled={resendLoading || cooldown > 0}>
              {resendLoading ? (
                <Spinner size="sm" />
              ) : cooldown > 0 ? (
                <>Resend available in {cooldown}s</>
              ) : (
                <><RefreshCw className="h-4 w-4" /> Resend Code</>
              )}
            </Button>
          </>
        )}

        <div className="flex items-center justify-between text-sm">
          <Link to="/register" className="font-medium text-ink-400 transition hover:text-ink-50">
            Change Email
          </Link>
          <Link to="/login" className="font-semibold text-brand-400 hover:text-brand-300">
            Back to Login
          </Link>
        </div>

        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-ink-400">
          <ArrowRight className="h-3 w-3" />
          Have a verification link from an older email? It still works — just open it.
        </p>
      </div>
    </AuthLayout>
  );
}

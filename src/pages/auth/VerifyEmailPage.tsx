import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, RefreshCw, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Feedback';
import { supabase } from '@/lib/supabase';

const RESEND_COOLDOWN_SECONDS = 60;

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
  const [password, setPassword] = useState('');
  const [showPasswordCheck, setShowPasswordCheck] = useState(false);
  const [checking, setChecking] = useState(false);
  const [notVerifiedMsg, setNotVerifiedMsg] = useState('');
  const [checkError, setCheckError] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSent, setResendSent] = useState(false);
  const [resendError, setResendError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  const goToDashboard = (destination = '/dashboard') => {
    navigateRef.current(destination, { replace: true });
  };

  // If a verified session already exists (e.g. user confirmed via the email
  // link in this browser), go straight to the dashboard.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const verified = Boolean(data.session?.user?.email_confirmed_at);
      if (data.session?.user && verified) goToDashboard();
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (event === 'SIGNED_IN' && newSession?.user?.email_confirmed_at) {
        goToDashboard();
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => (c <= 1 ? 0 : c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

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
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setResendLoading(false);
    if (resendErr) {
      setResendError(resendErr.message);
      return;
    }
    setResendSent(true);
    setCooldown(RESEND_COOLDOWN_SECONDS);
  };

  const handleVerifyCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotVerifiedMsg('');
    setCheckError('');
    setChecking(true);

    // A password sign-in is the secure, Supabase-supported way to check
    // verification: it only succeeds once the email is confirmed, and it
    // establishes the real session on success. No manual flags are set.
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setChecking(false);

    if (signInError) {
      if (signInError.message.toLowerCase().includes('not confirmed') || signInError.status === 400) {
        setNotVerifiedMsg('Your email is not verified yet. Please check your inbox.');
        return;
      }
      setCheckError(signInError.message);
      return;
    }
    if (data.session?.user?.email_confirmed_at) {
      goToDashboard();
    } else {
      setNotVerifiedMsg('Your email is not verified yet. Please check your inbox.');
    }
  };

  return (
    <AuthLayout title="Verify Your Email" subtitle="One quick step left — confirm your email to start earning.">
      <div className="space-y-5">
        <div className="flex flex-col items-center rounded-2xl bg-ink-800/60 p-6 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-600/20">
            <Mail className="h-7 w-7 text-brand-400" />
          </div>
          {email ? (
            <>
              <p className="mt-4 text-sm text-ink-400">We sent a verification link to</p>
              <p className="mt-1 font-mono text-sm font-semibold text-white">{maskEmail(email)}</p>
            </>
          ) : (
            <p className="mt-4 text-sm text-ink-400">
              We sent a verification link to your email address. Click the link in that email to confirm your account.
            </p>
          )}
          <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-400">
            <ShieldCheck className="h-3.5 w-3.5 text-accent-400" />
            Didn't receive it? Send it again below.
          </p>
        </div>

        {resendSent && (
          <div className="flex items-center gap-2 rounded-xl bg-accent-400/10 p-3 text-sm text-accent-400">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Verification email sent! Check your inbox and click the link.
          </div>
        )}
        {resendError && (
          <div className="flex items-center gap-2 rounded-xl bg-danger-500/10 p-3 text-sm text-danger-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {resendError}
          </div>
        )}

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

        <Button onClick={handleResend} variant="secondary" fullWidth disabled={resendLoading || cooldown > 0}>
          {resendLoading ? (
            <Spinner size="sm" />
          ) : cooldown > 0 ? (
            <>Resend available in {cooldown}s</>
          ) : (
            <><RefreshCw className="h-4 w-4" /> Resend Verification Email</>
          )}
        </Button>

        <div className="rounded-2xl border border-ink-200 p-4">
          {!showPasswordCheck ? (
            <Button onClick={() => setShowPasswordCheck(true)} fullWidth>
              <>I've Verified My Email <ArrowRight className="h-4 w-4" /></>
            </Button>
          ) : (
            <form onSubmit={handleVerifyCheck} className="space-y-3">
              <p className="text-xs text-ink-400">
                Confirm your password to check your verification status and continue. This signs you in with a real
                session — it only works once your email is verified.
              </p>
              <Input
                label="Password"
                type="password"
                name="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              {notVerifiedMsg && (
                <div className="flex items-start gap-2 rounded-xl bg-warning-500/10 p-3 text-sm text-warning-400">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {notVerifiedMsg}
                </div>
              )}
              {checkError && (
                <div className="flex items-start gap-2 rounded-xl bg-danger-500/10 p-3 text-sm text-danger-400">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {checkError}
                </div>
              )}
              <Button type="submit" fullWidth disabled={checking}>
                {checking ? <Spinner size="sm" /> : <>Continue <ArrowRight className="h-4 w-4" /></>}
              </Button>
            </form>
          )}
        </div>

        <div className="flex items-center justify-between text-sm">
          <Link to="/register" className="font-medium text-ink-400 transition hover:text-ink-50">
            Change Email
          </Link>
          <Link to="/login" className="font-semibold text-brand-400 hover:text-brand-300">
            Back to Login
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Feedback';
import { supabase } from '@/lib/supabase';

type CallbackState = 'pending' | 'verified' | 'error';

const RESEND_COOLDOWN_SECONDS = 60;

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [state, setState] = useState<CallbackState>('pending');
  const [errorMessage, setErrorMessage] = useState('');
  const [resendEmail, setResendEmail] = useState('');
  const [resendSent, setResendSent] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendError, setResendError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const handled = useRef(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => (c <= 1 ? 0 : c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const oauthError = searchParams.get('error_description') || searchParams.get('error');
    const hasToken =
      searchParams.get('code') ||
      window.location.hash.includes('access_token') ||
      searchParams.get('token_hash');

    if (oauthError) {
      setErrorMessage(decodeURIComponent(oauthError));
      setState('error');
      return;
    }

    // The Supabase client (detectSessionInUrl) exchanges ?code= (PKCE) or
    // #access_token (implicit) automatically during init. Wait briefly for
    // that session to appear, then send the user to the dashboard.
    const timeout = setTimeout(() => {
      setState((prev) => (prev === 'pending' ? 'error' : prev));
      setErrorMessage((prevMsg) => prevMsg || 'This verification link is invalid or has expired. Request a new verification email below.');
    }, 8000);

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        clearTimeout(timeout);
        setState('verified');
        const redirect = searchParams.get('redirect') || '/dashboard';
        setTimeout(() => navigate(redirect, { replace: true }), 1200);
        return;
      }
      const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
        if (newSession?.user) {
          clearTimeout(timeout);
          setState('verified');
          const redirect = searchParams.get('redirect') || '/dashboard';
          setTimeout(() => navigate(redirect, { replace: true }), 1200);
        }
      });
      return () => sub.subscription.unsubscribe();
    });

    return () => clearTimeout(timeout);
  }, [navigate, searchParams]);

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resendLoading || cooldown > 0) return;
    setResendError('');
    setResendLoading(true);
    const { error: resendErr } = await supabase.auth.resend({
      type: 'signup',
      email: resendEmail.trim(),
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

  return (
    <AuthLayout title="Email verification" subtitle="Confirming your email address...">
      {state === 'pending' && (
        <div className="py-8 text-center">
          <Spinner size="lg" />
          <p className="mt-4 text-sm text-ink-400">Verifying your email, please wait...</p>
        </div>
      )}

      {state === 'verified' && (
        <div className="py-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-brand-400" />
          <p className="mt-4 font-semibold text-white">Email verified!</p>
          <p className="mt-2 text-sm text-ink-400">Taking you to your dashboard...</p>
        </div>
      )}

      {state === 'error' && (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl bg-danger-500/10 p-4">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger-400" />
            <p className="text-sm text-danger-400">{errorMessage}</p>
          </div>

          {resendSent ? (
            <div className="flex items-center gap-2 rounded-xl bg-accent-400/10 p-3 text-sm text-accent-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Verification email sent! Check your inbox and click the new link.
            </div>
          ) : (
            <form onSubmit={handleResend} className="space-y-3">
              <Input
                label="Your email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={resendEmail}
                onChange={(e) => setResendEmail(e.target.value)}
                required
                autoComplete="email"
              />
              {resendError && <div className="rounded-xl bg-danger-500/10 p-3 text-sm text-danger-400">{resendError}</div>}
              <Button type="submit" fullWidth disabled={resendLoading || cooldown > 0}>
                {resendLoading ? (
                  <Spinner size="sm" />
                ) : cooldown > 0 ? (
                  <>Resend available in {cooldown}s</>
                ) : (
                  <><Mail className="h-4 w-4" /> Resend verification email</>
                )}
              </Button>
            </form>
          )}

          <p className="text-center text-sm text-ink-400">
            Already verified?{' '}
            <Link to="/login" className="font-semibold text-brand-400 hover:text-brand-300">Sign in</Link>
          </p>
        </div>
      )}
    </AuthLayout>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, X, RefreshCw, CheckCircle2, AlertCircle, BellDot } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Feedback';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

const RESEND_COOLDOWN_SECONDS = 60;
const DISMISS_KEY = 'wp-email-confirm-dismissed';

export function EmailConfirmBanner() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [remindOpen, setRemindOpen] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSent, setResendSent] = useState(false);
  const [resendError, setResendError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [verifiedFlash, setVerifiedFlash] = useState(false);
  const email = user?.email || '';
  const emailRef = useRef(email);
  emailRef.current = email;

  const isUnverified = Boolean(user && !user.email_confirmed_at);

  // Session may become verified in the background (user clicked the email
  // link, or reloaded after verifying) — pick that up and dismiss.
  useEffect(() => {
    if (!isUnverified) return;
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === 'USER_UPDATED' || event === 'SIGNED_IN') && session?.user?.email_confirmed_at) {
        setVerifiedFlash(true);
        setTimeout(() => setVisible(false), 3000);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [isUnverified]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => (c <= 1 ? 0 : c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  // Show the banner for unverified users unless they dismissed it this session.
  // A previously-dismissed reminder stays available as a small bell pill.
  useEffect(() => {
    if (isUnverified && !dismissed && !sessionStorage.getItem(DISMISS_KEY)) {
      setVisible(true);
    }
  }, [isUnverified, dismissed]);

  const dismiss = () => {
    setVisible(false);
    setDismissed(true);
    setRemindOpen(true);
    sessionStorage.setItem(DISMISS_KEY, '1');
  };

  const handleResend = async () => {
    setResendError('');
    setResendSent(false);
    setResendLoading(true);
    const { error: resendErr } = await supabase.auth.resend({
      type: 'signup',
      email: emailRef.current,
    });
    setResendLoading(false);
    if (resendErr) {
      setResendError(resendErr.message);
      return;
    }
    setResendSent(true);
    setCooldown(RESEND_COOLDOWN_SECONDS);
  };

  if (!isUnverified) return null;

  const handleVerify = () => {
    navigate('/dashboard/account?tab=profile&verify=1');
  };

  // Compact reminder pill after dismissal
  if (!visible) {
    return remindOpen ? (
      <div className="fixed bottom-20 right-4 z-30 lg:bottom-6">
        <button
          onClick={() => { setVisible(true); setRemindOpen(false); sessionStorage.removeItem(DISMISS_KEY); }}
          className="flex items-center gap-2 rounded-full border border-warning-500/40 bg-ink-900/95 px-4 py-2 text-xs font-semibold text-warning-400 shadow-lg backdrop-blur transition hover:bg-ink-800"
        >
          <BellDot className="h-4 w-4" />
          Confirm your email
        </button>
      </div>
    ) : null;
  }

  return (
    <div className="mb-4 lg:mb-6">
      <div className="relative overflow-hidden rounded-2xl border border-warning-500/30 bg-gradient-to-r from-warning-500/10 to-transparent p-4 pr-10 sm:p-5">
        <button
          onClick={dismiss}
          aria-label="Dismiss"
          className="absolute right-3 top-3 rounded-lg p-1 text-ink-400 transition hover:bg-ink-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-warning-500/15">
            {verifiedFlash ? (
              <CheckCircle2 className="h-5 w-5 text-success-400" />
            ) : (
              <Mail className="h-5 w-5 text-warning-400" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-white">Confirm Your Email</p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-400">
              {verifiedFlash
                ? 'Email verified! Your account is fully activated.'
                : 'Your account is ready! Please verify your email address to secure your WorkPixo account.'}
            </p>

            {verifiedFlash ? null : (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button onClick={handleVerify} size="sm" className="px-4 py-1.5 text-xs">
                  <Mail className="h-3.5 w-3.5" /> Verify Email
                </Button>
                {resendSent ? (
                  <span className="flex items-center gap-1 text-xs text-accent-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Email sent!
                  </span>
                ) : resendError ? (
                  <span className="flex items-center gap-1 text-xs text-danger-400">
                    <AlertCircle className="h-3.5 w-3.5" /> {resendError}
                  </span>
                ) : (
                  <button
                    onClick={handleResend}
                    disabled={resendLoading || cooldown > 0}
                    className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-ink-400 transition hover:text-white disabled:opacity-50"
                  >
                    {resendLoading ? (
                      <Spinner size="sm" />
                    ) : cooldown > 0 ? (
                      <>Resend available in {cooldown}s</>
                    ) : (
                      <><RefreshCw className="h-3.5 w-3.5" /> Resend Email</>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

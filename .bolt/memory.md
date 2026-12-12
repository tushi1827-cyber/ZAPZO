# Project memory

## Product intent & audience

- WorkPixo: a coin-based rewards/earnings platform where users accumulate coins and withdraw them as real currency.
- Coin conversion is fixed: 10 Coins = ₹1 (INR). Never change this.
- Audience: everyday users withdrawing earned coins to Indian payment methods (UPI, gift cards, etc.).

## Brand personality & voice

- Premium light fintech aesthetic — clean, trustworthy, polished, production-grade; not cookie-cutter.
- UI copy is functional and clear (validation messages, limits, statuses).

## Visual design & UX direction

- **Theme:** Premium light fintech. Subtle premium green gradients for balance/hero elements; green for selected states, accents, final-amount highlights.
- **Layout/cards:** Clean cards, consistent spacing; payment method cards equal-sized with compact logos in white chips; selected method shows green border + checkmark badge.
- **Hierarchy:** Primary figure (coin balance) hero-sized; INR equivalent secondary; summary rows muted except Final Amount in green-tinted row.
- **Quick actions:** Quick amount buttons (50, 100, 200, MAX) disabled when outside min limit or balance — never bypass validation.
- **History:** Compact per-item cards with amount, date, method, status badge, rejection reason if present.
- **Timelines:** Numbered vertical timeline for step-by-step explainers. Policy/delivery sections collapsible (collapsed by default); preserve all text.
- **Icons:** lucide-react only.
- **Auth/OTP screen:** Email icon, "Verify Your Email" heading, masked email; six separate OTP boxes with auto-advance focus, backspace/arrow navigation, and full-code paste; loading/success/invalid-code/expired-code states; resend countdown; Change Email and Back to Login links. Mobile responsive.

## Decisions, constraints & rationale

- Stack: Vite + React + JSX, Tailwind CSS, lucide-react; imports use `@/` alias (see `.bolt/prompt`). Supabase SDK is supabase-js 2.57.4.
- **Email verification is now 6-digit OTP based** (replaced the earlier password-check-as-verification approach in `src/pages/auth/VerifyEmailPage.tsx`):
  - Signup → masked-email OTP screen → `verifyOtp({ email, token, type: 'signup' })` → real Supabase session → dashboard. Password sign-in is NOT used as a verification substitute.
  - Resend uses `resend({ type: 'signup', email })` with 60s cooldown; invalid vs expired codes get distinct error messages.
  - Change Email and Back to Login options present on the OTP screen.
- The legacy email-link callback route (`/auth/callback`, signup sets `emailRedirectTo` to it) was intentionally kept — emailed links still work alongside OTP; do not remove until compatibility is confirmed.
- `ProtectedRoute.tsx` still redirects unconfirmed sessions to the verification screen; no fake sessions, no manual `email_confirmed_at` edits, no service-role key exposure.
- Referral codes travel in signup form data (not email links) — preserved independently of verification flow. Handle already-registered/verified emails correctly; prevent duplicate accounts.
- Login (handles `?registered=1`), password reset, logout, and referral tracking must not be broken by auth changes.
- Do not change withdrawal APIs, DB, RPC functions, validation, payment logic, limits, or coin conversion. No migrations, no production deploys, no Dashboard/email-template changes without explicit approval.
- After changes: run typecheck + build, report modified files, and give Preview testing steps.

## Open questions & assumptions

- **Pending approval:** whether the Supabase Dashboard "Confirm signup" email template contains `{{ .Token }}` (6-digit code). If it only has the confirmation link, OTP boxes will never receive a code. Requested change: template body should include `{{ .Token }}` (optionally keep `{{ .ConfirmationURL }}`). Awaiting user confirmation.
- Supabase "Redirect URLs" allowlist must include `/auth/callback` (and preview URL); approval for that Dashboard setting still unconfirmed.
- Email delivery reliability in preview is unconfirmed — resend errors there may be email-service, not flow bugs.
- Exact min/max withdrawal limits and payment method lists live in existing page logic; backend/DB schema and RPC names owned by existing code — not restated here.
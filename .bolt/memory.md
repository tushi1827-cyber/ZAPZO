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
- **Email verification is 6-digit OTP based** (`verifyOtp({ email, token, type: 'signup' })` → real session → dashboard). Password sign-in is not a verification substitute. Resend uses `resend({ type: 'signup', email })` with 60s cooldown; invalid vs expired codes get distinct errors.
- **Legacy email-link callback route (`/auth/callback`) is kept** — emailed links still work alongside OTP. It also contains a resend button.
- `ProtectedRoute.tsx` redirects unconfirmed sessions to the verification screen; no fake sessions, no manual `email_confirmed_at` edits, no service-role key exposure.
- Referral codes travel in signup form data (not email links). Login (`?registered=1`), password reset, logout, and referral tracking must not be broken by auth changes.
- Do not change withdrawal APIs, DB, RPC functions, validation, payment logic, limits, or coin conversion. No migrations, deploys, or Dashboard/email-template changes without explicit approval.
- After changes: run typecheck + build, report modified files, and give Preview testing steps.

### Email rate-limit investigation (read-only, complete; awaiting approval)

- Both signup confirmation and resend OTP count against Supabase's per-recipient email limit; they stack. Repeated signup attempts with the same unverified email also re-send confirmation emails.
- **Root cause found:** the callback page's resend button has no cooldown (only a loading flag) — the verification page and dashboard banner resend buttons both enforce the proper 60s cooldown. Repeated clicking there alone can trip "Email rate limit exceeded" (built-in Supabase email service, ~2–4 emails/hour/recipient on default setup).
- No automatic duplicate sends: React double-mount only re-runs session checks; all email sends are user-triggered. Resends for the same address can come from three screens.
- Auth logs / email-provider settings not inspectable with available tools — needs Supabase Dashboard (Logs → Auth).
- **Proposed fixes pending approval:** (1) add the 60s cooldown to the callback page's resend button (frontend-only, safe); (2) optional: custom SMTP in Dashboard; (3) optional: raise "Confirm signup" rate limit in Dashboard. No changes made yet.

## Open questions & assumptions

- Approval pending: applying fix 1 (callback-page resend cooldown); whether user also wants SMTP setup or rate-limit raise guidance.
- Whether the Supabase "Confirm signup" email template contains `{{ .Token }}` — if not, OTP boxes never receive a code. Awaiting user confirmation.
- Supabase "Redirect URLs" allowlist must include `/auth/callback` (and preview URL); approval unconfirmed.
- Email delivery reliability in preview is unconfirmed — resend errors may be email-service side, not flow bugs.
- Exact min/max withdrawal limits and payment method lists live in existing page logic; backend/DB schema and RPC names owned by existing code — not restated here.
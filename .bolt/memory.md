# Project memory

## Product intent & audience

- WorkPixo: a coin-based rewards/earnings platform where users accumulate coins and withdraw them as real currency.
- Coin conversion is fixed: 10 Coins = ₹1 (INR). Never change this.
- Audience: everyday users withdrawing earned coins to Indian payment methods (UPI, gift cards, etc.).
- Referral system: each profile has a unique `referral_code` minted by a DB function on signup (format `WORKPIXO-XXXXX`); Referral page displays the profile's code and builds links as `<origin>/register?ref=CODE`; lookup matches codes as-is. No users exist yet (empty profiles table).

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

- Stack: Vite + React + JSX, Tailwind CSS, lucide-react; imports use `@/` alias (see `.bolt/prompt`). Supabase is already integrated — never re-provision, create, or reconnect it. SDK: supabase-js 2.57.4.
- **Email verification is 6-digit OTP based** (`verifyOtp({ email, token, type: 'signup' })` → real session → dashboard). Password sign-in is not a verification substitute. Resend uses `resend({ type: 'signup', email })` with 60s cooldown; invalid vs expired codes get distinct errors.
- Legacy email-link callback route (`/auth/callback`) kept — emailed links work alongside OTP.
- `ProtectedRoute.tsx` redirects unconfirmed sessions to the verification screen; no fake sessions, no manual `email_confirmed_at` edits, no service-role key exposure.
- Referral codes travel in signup form data (not email links). Login (`?registered=1`), password reset, logout, and referral tracking must not be broken by auth changes.
- Do not change withdrawal APIs, DB, RPC functions, validation, payment logic, limits, or coin conversion. No migrations, deploys, or Dashboard/email-template changes without explicit approval.
- After changes: run typecheck + build, report modified files, and give Preview testing steps.

### Completed work (do not redo)

- **Email rate-limit fix (frontend-only, complete):** fix applied only to `src/pages/auth/AuthCallbackPage.tsx` — 60s resend countdown, disabled button while sending/during cooldown, countdown label, handler-level guards against duplicate resends. All resend surfaces enforce the same cooldown. Not deployed. Root cause: Supabase per-recipient email limit (~2–4/hour on built-in service); callback page lacked cooldown.
- **Rebrand verification (read-only, complete):** ZAPZO→WorkPixo rebrand fully applied — DB code generator mints `WORKPIXO-XXXXX`, zero ZAPZO strings anywhere in frontend, settings site name is "WorkPixo", zero stored codes exist (no users, no data migration needed). Rewards/qualification logic untouched. Typecheck + build pass. Nothing modified or deployed.

## Open questions & assumptions

- Whether the Supabase "Confirm signup" email template contains `{{ .Token }}` — if not, OTP boxes never receive a code. Awaiting user confirmation.
- Supabase "Redirect URLs" allowlist must include `/auth/callback` (and preview URL); approval unconfirmed.
- Optional follow-ups not requested: custom SMTP or raising the "Confirm signup" rate limit (needs user action in Supabase Dashboard).
- Email delivery reliability in preview is unconfirmed — resend errors may be email-service side, not flow bugs.
- Referral reward/qualification rules are defined in existing code/DB; exact withdrawal limits and payment method lists also live in existing logic — not restated here.
# Project memory

## Product intent & audience

- WorkPixo: a coin-based rewards/earnings platform where users accumulate coins and withdraw them as real currency.
- Coin conversion is fixed: 10 Coins = ₹1 (INR). Never change this.
- Audience: everyday users withdrawing earned coins to Indian payment methods (UPI, gift cards, etc.).
- Referral system: each profile has a unique `referral_code` minted by a DB function on signup (format `WORKPIXO-XXXXX`); Referral page displays the code and builds links as `<origin>/register?ref=CODE`; lookup matches codes as-is. No users exist yet (empty profiles table).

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
- **Auth/OTP screen:** Email icon, "Verify Your Email" heading, masked email; 6 OTP boxes with auto-advance focus, backspace/arrow navigation, full-code paste; loading/success/invalid/expired states; resend countdown; Change Email / Back to Login links. Mobile responsive. Only one screen handles OTP entry — no digit-count references elsewhere.

## Decisions, constraints & rationale

- Stack: Vite + React + JSX, Tailwind CSS, lucide-react; imports use `@/` alias (see `.bolt/prompt`). Supabase already integrated — never re-provision/reconnect. SDK: supabase-js 2.57.4.
- **Email verification is OTP based, now 6 digits.** User has set Supabase Dashboard OTP Length to 6 and tested it. `verifyOtp({ email, token, type: 'signup' })` receives the complete token as one string, no truncation, leading zeros preserved. Password sign-in is not a substitute. Resend uses `resend({ type: 'signup', email })` with 60s cooldown; invalid vs expired get distinct errors.
- **VerifyEmailPage.tsx** uses a single length constant (now 6) driving box count, paste distribution, auto-advance, backspace/arrows, validation ("enter all 6 digits"), and copy. Legacy 8-digit codes from earlier emails no longer work — Resend is the fallback path.
- **Confirm Signup email template:** user-provided spec — `{{ .Token }}` displayed in a separate centered section, large/bold, light background, comfortable spacing, no hardcoded OTP, WorkPixo branding; template also included `{{ .ConfirmationURL }}` as a secondary link. Whether user has applied it in Dashboard remains unverified.
- Do not disable email confirmation, do not bypass verification, no user-record/referral/DB-schema changes, no deploys, no unrelated auth changes.
- Legacy email-link route (`/auth/callback`) kept so emailed links still work alongside OTP.
- `ProtectedRoute.tsx` redirects unconfirmed sessions to verification; no fake sessions, no manual `email_confirmed_at` edits, no service-role key exposure.
- Referral codes travel in signup form data (not email links). Login (`?registered=1`), password reset, logout, referral tracking must not break with auth changes.
- Do not change withdrawal APIs, DB, RPC, validation, payment logic, limits, or coin conversion. No migrations or Dashboard/email-template changes without explicit approval. Never expose SMTP/API secrets.
- After changes: run typecheck + build, report modified files, give Preview testing steps.
- User favors strict, read-only investigations with evidence-based diagnosis before fixes; wait for approval before touching external settings.

### Completed work (do not redo)

- **OTP 6-digit migration (complete):** Supabase set to 6 by user; `src/pages/auth/VerifyEmailPage.tsx` constant switched 8→6 (boxes, paste, focus, validation, copy). Typecheck + build pass. Not deployed.
- **Email rate-limit fix (frontend-only, complete):** in `src/pages/auth/AuthCallbackPage.tsx` — 60s resend countdown, disabled send button, duplicate-send guards; all resend surfaces enforce cooldown.
- **Rebrand verification (read-only, complete):** ZAPZO→WorkPixo fully applied; zero ZAPZO strings; no stored codes (no users).
- **Signup "Error sending confirmation email" investigation (read-only, complete):** raw Supabase SMTP-send failure; project secret store has no Resend API key; leading hypotheses: broken/stale Resend SMTP config or unverified sender domain in Resend; rate limiting ruled unlikely. Safest fix is user-side in Supabase SMTP Settings + Resend Domains.

## Open questions & assumptions

- Whether the applied Confirm Signup template retains `{{ .Token }}` (and `{{ .ConfirmationURL }}`) — unverified; without `{{ .Token }}` OTP boxes never receive a code.
- Supabase "Redirect URLs" allowlist must include `/auth/callback` (and preview URL); approval unconfirmed.
- Whether the app's Resend-based email function needs a re-added API key in secrets; underlying SMTP-send failure unresolved — awaiting user's Dashboard evidence/approval.
- Optional follow-ups not requested: custom SMTP hardening or raising "Confirm signup" rate limit (user action in Supabase Dashboard).
- Referral reward rules, withdrawal limits, and payment method lists live in existing code/DB — not restated here.
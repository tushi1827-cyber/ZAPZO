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
- **Auth/OTP screen:** Email icon, "Verify Your Email" heading, masked email; **eight separate OTP boxes** (Supabase signup OTPs are 8 digits) with auto-advance focus, backspace/arrow navigation, full-code paste; loading/success/invalid/expired states; resend countdown; Change Email / Back to Login links. Mobile responsive. Only one screen handles OTP entry — no other "6-digit" references remain in the app.

## Decisions, constraints & rationale

- Stack: Vite + React + JSX, Tailwind CSS, lucide-react; imports use `@/` alias (see `.bolt/prompt`). Supabase already integrated — never re-provision/reconnect. SDK: supabase-js 2.57.4.
- **Email verification is OTP based** — actual token length is **8 digits** (confirmed via delivered Resend email; Supabase default). `verifyOtp({ email, token, type: 'signup' })` receives the complete token as one string, no truncation, leading zeros preserved. Password sign-in is not a substitute. Resend uses `resend({ type: 'signup', email })` with 60s cooldown; invalid vs expired get distinct errors. Do not change Supabase settings/templates to "fix" length — frontend adapts instead.
- Legacy email-link route (`/auth/callback`) kept so emailed links still work alongside OTP.
- `ProtectedRoute.tsx` redirects unconfirmed sessions to verification; no fake sessions, no manual `email_confirmed_at` edits, no service-role key exposure.
- Referral codes travel in signup form data (not email links). Login (`?registered=1`), password reset, logout, referral tracking must not break with auth changes.
- Do not change withdrawal APIs, DB, RPC, validation, payment logic, limits, or coin conversion. No migrations, deploys, or Dashboard/email-template changes without explicit approval. Never disable email confirmation or expose SMTP/API secrets.
- After changes: run typecheck + build, report modified files, give Preview testing steps.
- User favors strict, read-only investigations with evidence-based diagnosis before fixes; wait for approval before touching external settings.

### Completed work (do not redo)

- **OTP length fix (frontend-only, complete):** `src/pages/auth/VerifyEmailPage.tsx` — code-length constant changed 6 → 8, driving eight boxes, paste distribution, auto-advance, validation, aria labels, and copy ("8-digit code"). Paste, auto-focus, backspace, resend cooldown, error handling all preserved; token joined as one string. Typecheck + build pass. Not deployed.
- **Email rate-limit fix (frontend-only, complete):** in `src/pages/auth/AuthCallbackPage.tsx` — 60s resend countdown, disabled send button, duplicate-send guards; all resend surfaces enforce cooldown. Not deployed. Root cause: Supabase per-recipient email limit (~2–4/hour on built-in service).
- **Rebrand verification (read-only, complete):** ZAPZO→WorkPixo fully applied; zero ZAPZO strings; site name "WorkPixo"; no stored codes (no users). Typecheck + build pass.
- **Signup "Error sending confirmation email" investigation (read-only, complete, no changes made):** error is Supabase Auth's raw SMTP-send failure (not app validation/rate-limit/duplicates). Project secret store has no Resend API key; app's own Resend-based email function shows a "sent" welcome email (Nov 11) but a failed task-rejection email — credentials likely missing/stale. Leading hypotheses: incomplete/broken Resend SMTP config (host `smtp.resend.com`, port 587/465, user `resend`, password = Resend API key) or unverified sender domain in Resend. Rate limiting ruled unlikely. Safest fix (user-side): re-save Resend SMTP values + test email in Supabase SMTP Settings, verify `workpixo.com` in Resend Domains, keep both `{{ .Token }}` and `{{ .ConfirmationURL }}` in template, fallback test with custom SMTP disabled. Awaiting user's Dashboard evidence/approval.

## Open questions & assumptions

- **Active:** exact Supabase SMTP settings, Resend domain verification status, and "Confirm signup" template contents — all Dashboard-only; user to supply evidence or approve changes.
- Whether the Confirm Signup template contains `{{ .Token }}` (and `{{ .ConfirmationURL }}`) — unconfirmed; without it OTP boxes never receive a code. (A delivered email with an 8-digit code suggests `{{ .Token }}` is present, but template contents remain unverified.)
- Supabase "Redirect URLs" allowlist must include `/auth/callback` (and preview URL); approval unconfirmed.
- Whether the app's Resend-based email function needs a re-added API key in secrets (welcome email sent once; later sends failed).
- Optional follow-ups not requested: custom SMTP hardening or raising "Confirm signup" rate limit (user action in Supabase Dashboard).
- Referral reward rules, withdrawal limits, and payment method lists live in existing code/DB — not restated here.
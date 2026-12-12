# Project memory

## Product intent & audience

- WorkPixo: a coin-based rewards/earnings platform where users accumulate coins and withdraw them as real currency.
- Coin conversion is fixed: 10 Coins = ₹1 (INR). Never change this.
- Audience: everyday users withdrawing earned coins to Indian payment methods (UPI, gift cards, etc.).

## Brand personality & voice

- Premium light fintech aesthetic — clean, trustworthy, polished, production-grade.
- Not cookie-cutter; designs should feel distinct and refined.
- UI copy is functional and clear (validation messages, limits, statuses).

## Visual design & UX direction

- **Theme:** Premium light fintech. Subtle premium green gradients for balance/hero elements.
- **Color cues:** Green for selected states, accents, and final-amount highlights; muted secondary rows for summary hierarchy.
- **Layout/cards:** Content grouped in clean cards with consistent spacing and alignment. Payment method cards equal-sized with compact logos/icons in white chips.
- **Selection pattern:** Selected payment method shows green border plus checkmark badge.
- **Hierarchy:** Primary figure (coin balance) large/hero; INR equivalent secondary; summary rows muted except Final Amount in green-tinted row.
- **Quick actions:** Quick amount buttons (50, 100, 200, MAX) disabled when outside min limit or available balance — never bypass validation.
- **History:** Compact per-item cards with amount, date, method, status badge, and rejection reason if present.
- **Timelines:** Numbered vertical timeline with connecting line for step-by-step explainers.
- **Long content:** Policy/delivery sections collapsible (collapsed by default); preserve all text.
- **Icons:** lucide-react only.
- **Auth screens:** Verification screen follows premium light style — email icon, "Verify Your Email" heading, masked email address, resend/confirm buttons with loading/success/error states.

## Decisions, constraints & rationale

- Stack: Vite + React + JSX, Tailwind CSS, lucide-react. No extra UI/icon packages unless explicitly requested. Imports use `@/` alias (see `.bolt/prompt`).
- Do not change withdrawal APIs, database, RPC functions, validation rules, payment logic, min/max limits, or coin conversion.
- Do not invent processing times or payment guarantees. Do not deploy to production.
- Backend: Supabase (RPC functions referenced). Preserve existing auth architecture; never modify DB schema, user/referral records, or run migrations. Supabase Dashboard auth settings require explicit user approval before changes — do not change them unilaterally.
- Never bypass email verification, mark users verified manually, create fake sessions, or expose service-role keys/credentials.
- Auth flow (fixed): signup sets `emailRedirectTo` to `/auth/callback`; dedicated callback route handles the email confirmation token exchange (PKCE-style), then redirects verified users to the dashboard. Invalid/expired links show an error with a resend option.
- Referral codes travel in signup form data, not the email link — preserved independently of verification redirects.
- **In-site verification flow (added):** After signup, users land on `/verify-email` (`src/pages/auth/VerifyEmailPage.tsx`) instead of login. It shows a masked email, a resend button (Supabase resend with 60s cooldown + loading/success/error states), and an "I've Verified My Email" button that performs a real password sign-in — Supabase rejects it until the email is confirmed, so the check is genuine. Verified users get a real session and go to the dashboard; unverified see "Your email is not verified yet. Please check your inbox."
- Email-link path still works via the existing callback route; same-browser session detection auto-proceeds from the verification screen.
- `ProtectedRoute.tsx` redirects sessions without a confirmed email to the verification screen — unverified users cannot reach dashboard/admin pages.
- RegisterPage (`src/pages/auth/RegisterPage.tsx`) and App routes (`src/App.tsx`) were modified for this flow; referral metadata and `emailRedirectTo` untouched.
- Login (handles `?registered=1`), password reset, logout, and referral tracking must not be broken by auth changes.
- After changes, run typecheck and build, report modified files, and give Preview testing steps.

## Open questions & assumptions

- Supabase "Redirect URLs" allowlist must include the app's `/auth/callback` route (and preview URL); user approval for that Dashboard setting was requested but not yet confirmed.
- Email delivery reliability in the preview environment is unconfirmed — resend errors there would be an email-service issue, not a flow bug.
- Exact min/max withdrawal limits and payment method lists live in existing page logic; not restated here.
- Backend/DB schema and RPC function names are owned by existing code; not documented to avoid drift.
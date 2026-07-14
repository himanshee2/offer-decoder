# Security considerations

This document covers the threats considered while building Offer Decoder and
how each is mitigated, plus the trade-offs made for a 24-hour build.

## Authentication & session handling

- **Passwords** are hashed with bcrypt (10 salt rounds) — never stored or
  logged in plaintext. `src/lib/auth.ts`.
- **Sessions** are JWTs signed with HS256, stored in an `httpOnly`, `sameSite=lax`
  cookie (and `secure` in production). `httpOnly` means client-side JavaScript
  — including any injected via XSS — cannot read the token.
- **Login enumeration**: the login endpoint returns the identical error
  ("Invalid email or password") whether the email doesn't exist or the
  password is wrong, so an attacker can't use response differences to build a
  list of registered emails. Signup similarly returns a generic 409 without
  confirming the email exists.

## Authorization

- Every offer is scoped to `userId`. The `/api/offers/[id]` route and the
  `/offers/[id]` page both check `offer.userId === user.userId` before
  returning data — a logged-in user cannot view or delete another user's
  offer even if they guess/enumerate a valid offer ID. A non-owned offer
  returns the same 404 as a non-existent one, so IDs can't be used to probe
  which offers exist.
- `middleware.ts` adds a second, independent check at the edge for all
  `/dashboard`, `/offers`, and `/compare` routes, so a future refactor that
  accidentally removes a page-level check doesn't silently open the route.

## Input validation & sanitization

- Every API route validates its body with Zod (`src/lib/validation.ts`)
  before touching the database or calling the AI — rejecting malformed
  emails, short passwords, and oversized payloads up front.
- Offer letter text is capped at 20,000 characters, which bounds both the
  cost of the AI call and the size of what gets stored.
- Prisma's parameterized queries mean there is no raw SQL string
  concatenation anywhere in the app, which rules out classic SQL injection.
- All user-supplied text is rendered through React/JSX, which escapes output
  by default — this is what prevents stored XSS from, say, an offer letter
  that contains `<script>` tags.

## AI-specific risks

- **Prompt injection via the offer letter**: since the "offer letter text" is
  user-supplied and gets sent straight to the LLM, a malicious user could
  paste text designed to make the model ignore its instructions. The blast
  radius is limited because the AI's output only ever populates fields tied
  to *that user's own* offer record — it can't reach other users' data,
  execute code, or call any tool. Worst case is a garbled Offer entry, which
  the user can simply delete.
- **Cost/abuse control**: `src/lib/rateLimit.ts` caps each user to 5 AI-backed
  offer submissions per minute, so a script can't rack up a large Groq bill
  on one account. Documented limitation: this is in-memory and per-instance,
  so at real scale it should move to Redis (e.g. Upstash) to enforce the
  limit consistently across multiple server instances.
- **Hallucinated numbers**: extraction uses `temperature: 0` and an explicit
  "never invent numbers, use null if unsure" instruction, and the actual
  take-home calculation is done with plain deterministic math
  (`calculator.ts`), not by asking the AI to do arithmetic.

## Secrets

- `DATABASE_URL`, `JWT_SECRET`, and `GROQ_API_KEY` are read only from
  environment variables, never hardcoded, and `.env*` is gitignored so they
  can't end up in the repo.

## Known limitations (explicitly, not hidden)

- Rate limiting is in-memory and resets on redeploy/restart — fine for a
  single-instance assignment deployment, not for a multi-instance production
  service.
- The in-hand salary calculator assumes Basic = 40% of fixed CTC and a flat
  ₹200/month professional tax; both are documented approximations in
  `calculator.ts` since actual figures vary by company policy and state.
- There's no email verification step on signup — acceptable for this scope,
  but a real product would confirm ownership of the email before treating
  the account as fully active.

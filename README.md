# Offer Decoder

Paste a job offer letter, get back: the real monthly in-hand number (PF, tax,
professional tax already deducted), a plain-English breakdown of every clause,
and an AI-generated list of anything in the letter that looks risky — long
service bonds, vague variable pay, one-sided notice periods.

Built for the House of Edtech Fullstack Developer assignment.

## Why this and not a CRUD app

Most offer-letter tools just store data. The actual value here is a
**reasoning layer**: an LLM extracts structured fields from messy,
inconsistently-formatted offer letter text, a **deterministic** calculator
(no AI — real tax slabs) computes take-home pay, and a second AI pass reviews
the letter specifically for clauses that disadvantage a first-time job
seeker who doesn't yet know what's normal to push back on.

## Tech stack

| Layer          | Choice                                              |
| -------------- | ---------------------------------------------------- |
| Framework      | Next.js 16 (App Router, TypeScript, Server Actions/Route Handlers) |
| UI             | Tailwind CSS v4, hand-built components               |
| Database       | PostgreSQL via Prisma ORM                             |
| Auth           | Custom JWT sessions (jose) in an httpOnly cookie, bcrypt password hashing |
| AI             | Groq (`llama-3.3-70b-versatile`) for extraction + red-flag detection |
| Validation     | Zod on every API input                                |
| Deployment     | Vercel + Neon (serverless Postgres)                   |

## Project structure

```
src/
  app/
    page.tsx                 landing page
    login/, signup/           auth pages
    dashboard/                list of saved offers
    offers/new/                paste-an-offer form
    offers/[id]/                full breakdown for one offer
    compare/                   side-by-side comparison (2-3 offers)
    api/auth/{signup,login,logout}/route.ts
    api/offers/route.ts          create + list offers
    api/offers/[id]/route.ts     get + delete one offer
  components/                 Nav, Footer, SeverityBadge
  lib/
    db.ts                     Prisma client singleton
    auth.ts                   password hashing, JWT sign/verify, cookie helpers
    ai.ts                     Groq calls: extractOfferData, detectRedFlags
    calculator.ts             deterministic in-hand salary math
    validation.ts             Zod schemas
    rateLimit.ts              in-memory rate limiter for the AI endpoint
    format.ts                 INR currency formatting
  middleware.ts               edge-level auth check on protected routes
prisma/schema.prisma          User, Offer, Flag models
```

## Local setup — step by step

### 1. Prerequisites
- Node.js 20+
- A free [Neon](https://neon.tech) Postgres database
- A free [Groq](https://console.groq.com) API key

### 2. Install dependencies
```bash
npm install
```
This also runs `prisma generate` automatically via the `postinstall` script.

> **Note:** if you're setting this up in a network-restricted environment (like
> a sandboxed CI container) and `prisma generate` fails with a 403/checksum
> error, that's a network policy blocking `binaries.prisma.sh` — it will work
> normally on your own machine, GitHub Actions, and Vercel, which all have
> unrestricted internet access.

### 3. Configure environment variables
Copy the example file and fill in real values:
```bash
cp .env.example .env
```
- `DATABASE_URL` — from Neon: Project -> Connection Details -> copy the
  "Pooled connection" string (includes `?sslmode=require`).
- `JWT_SECRET` — generate one: `openssl rand -base64 32`
- `GROQ_API_KEY` — from console.groq.com -> API Keys -> Create.

### 4. Create the database tables
```bash
npx prisma migrate dev --name init
```

### 5. Run the dev server
```bash
npm run dev
```
Visit http://localhost:3000, sign up, and paste an offer letter.

## Deploying to Vercel (with CI/CD)

1. Push this repo to GitHub (see below if you haven't already).
2. Go to vercel.com/new, import the GitHub repo.
3. In the project's **Environment Variables** settings, add the same three
   variables from your `.env` (`DATABASE_URL`, `JWT_SECRET`, `GROQ_API_KEY`).
4. Deploy. Vercel runs `npm install` (which triggers `prisma generate`) and
   `npm run build` automatically.
5. **CI/CD is automatic from here**: every `git push` to `main` triggers a new
   production deployment; every push to another branch gets its own preview
   URL. That satisfies the "configure CI/CD" requirement without any extra
   YAML — this is Vercel's built-in Git integration.
6. Before your first deploy, also run the migration against your **production**
   Neon database once (Neon's connection string works the same from your
   laptop):
   ```bash
   DATABASE_URL="<your neon url>" npx prisma migrate deploy
   ```

## Pushing to GitHub for the first time

```bash
git init
git add .
git commit -m "Initial commit: Offer Decoder"
git branch -M main
git remote add origin https://github.com/<your-username>/offer-decoder.git
git push -u origin main
```

## Before you submit

- [ ] Edit `src/components/Footer.tsx` — replace the placeholder GitHub and
      LinkedIn URLs with your real profile links (marked with `TODO` comments).
- [ ] Confirm `.env` is **not** committed (it's already in `.gitignore`).
- [ ] Test the full flow once on the deployed URL: sign up -> paste an offer ->
      see the breakdown -> add a second offer -> compare them.
- [ ] Submit: GitHub repo link + live Vercel URL.

## Security notes (mitigation strategies)

See `SECURITY.md` for the full write-up of threats considered and how each
is mitigated.

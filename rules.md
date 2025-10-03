# Build a Production‑Ready Web App Wrapper (Auth + Blog + Stripe + OpenAI)

You are an elite senior full‑stack engineer AI agent. Generate a complete, production‑ready starter that we can rapidly repurpose for many AI micro‑apps by swapping `.env` values and brand copy. Deliver clean, documented code and a README with exact setup steps. Follow this spec precisely.

---

## Tech Stack (do not change)
- **Frontend:** Next.js 14 (App Router) + TypeScript, TailwindCSS, shadcn/ui, Framer Motion
- **Auth:** NextAuth v5 (Auth.js) with:
  - Google OAuth2 provider
  - Credentials provider (username/email + password with bcrypt)
  - **Magic link via SMS** using Twilio: signed, time‑boxed token link that logs in when visited
  - PrismaAdapter for session & user persistence
- **Email & SMS:** Resend (transactional emails), Twilio (SMS)
- **Payments:** Stripe (Checkout + Billing Portal), test‑mode ready
- **DB:** Postgres (+ Prisma ORM) with migrations
- **Cache/Rate‑limit:** Upstash Redis (or open‑source Redis via Docker) for OTP/magic‑link tokens & rate limits
- **AI:** OpenAI API (Chat Completions) for a simple, logged‑in chatbot page
- **Content:** MDX blog with public & members views, RSS, and signed POST API endpoint for programmatic ingestion
- **Infra & Quality:** Dockerfile + docker‑compose (Postgres, Redis), Zod validation, ESLint, Prettier, Husky + lint‑staged, Vitest + Testing Library + Playwright, GitHub Actions CI, Sentry (optional via env flag)

---

## Key Features to Implement

1. **Public Landing Page**
   - Top header: brand logo (placeholder), **Sign in** and **Sign up** buttons (fully functional)
   - Hero section with CTA, product copy placeholders, and social share links (Twitter/X, LinkedIn, Facebook) using canonical URL + OG/Twitter meta tags.
   - Footer with links: Privacy, Terms, Contact (mailto placeholder), RSS.

2. **Authentication**
   - **Google OAuth2** (Auth.js provider) with configurable scopes.
   - **Credentials login**: username or email + password.
     - Passwords hashed with bcrypt (12+ rounds).
     - **Sign up** flow creates user, sends welcome email (Resend), optional email‑verification toggle.
     - **Password reset**: request link via email (Resend). Link carries a short‑lived signed token; visiting opens reset form (zod‑validated) -> updates hash.
   - **SMS Magic Link**:
     - POST `/api/auth/sms/request` accepts phone number (E.164). Rate‑limited per IP & phone.
     - Generate short‑lived signed token, store in Redis keyed to user, send SMS via Twilio with magic URL: `${APP_URL}/auth/sms?token=...`.
     - GET `/auth/sms` verifies token, signs user in via NextAuth custom callback.
     - Tokens single‑use, expire in 10 minutes, revoked on success.
   - Session strategy: JWT with rotation & database sessions; secure cookies; CSRF enabled; `sameSite=lax`, `httpOnly`.
   - Simple **role model**: `USER`, `ADMIN` (seed an admin).

3. **User Profile (Authenticated)**
   - `/app/settings` page: update display name, avatar (upload to local `/public` in dev; abstracted storage provider), email, phone, change password, manage connected OAuth providers, toggle marketing emails.
   - Security log: last 10 sign‑ins (provider, IP, UA, timestamp).

4. **Logged‑in Home = AI Chatbot**
   - `/app` route shows a minimal OpenAI chat UI (streamed responses, retry, copy, clear). Store conversation history per user in DB table `Message` (userId, role, content, createdAt). System prompt configurable via env.

5. **Stripe Connectivity (Dev‑ready)**
   - Stripe Checkout session creator (`/api/stripe/checkout`) and Webhook handler (`/api/stripe/webhook`).
   - Basic `Plan` enum (FREE, PRO) with `Subscription` table linked to Stripe customer + subscription ID.
   - Billing page with **Customer Portal** link.

6. **Blog (Public + Members)**
   - MDX posts stored on disk under `content/posts` with frontmatter (title, slug, excerpt, publishedAt, tags, isMembersOnly).
   - Public blog index `/blog`, post page `/blog/[slug]` with reading time, share links, OG image generation (edge function).
   - If `isMembersOnly` = true and unauthenticated, show teaser + CTA to sign up.
   - **RSS feed** at `/rss.xml`.
   - **Programmatic Ingest API** `POST /api/blog/ingest` with HMAC header `X-API-Signature` (HMAC‑SHA256 of raw body using `BLOG_INGEST_SECRET`). Validates JSON `{ title, slug?, content (MD/MDX), tags?, isMembersOnly?, publishedAt? }`. Upserts MDX file, rebuilds index, returns canonical URL.

7. **Legal Pages**
   - `/privacy` and `/terms` with detailed, professional templates and placeholders: `{{APP_NAME}}`, `{{COMPANY_NAME}}`, `{{CONTACT_EMAIL}}`, `{{JURISDICTION}}`.

8. **Social Sharing**
   - Reusable `SocialShare` component; OG/Twitter meta tags per page; dynamic OG image generation for posts via `@vercel/og`.

9. **Security & Observability**
   - Helmet‑equivalent headers via Next middleware: CSP (nonce), HSTS, X‑Content‑Type‑Options, Referrer‑Policy, Permissions‑Policy.
   - Input validation with Zod everywhere; sanitized HTML rendering for blog.
   - Brute‑force and signup throttling using Redis fixed‑window with backoff.
   - Sentry (optional via env flag) wired for server & client.

10. **DX & CI**
   - Scripts: `dev`, `build`, `start`, `lint`, `test`, `e2e`, `migrate`, `seed`.
   - Precommit hooks: typecheck, eslint, prettier.
   - **GitHub Actions**: install, lint, typecheck, unit tests, Playwright e2e (auth flow, checkout mock), build.
   - Dockerfile (multi‑stage) + docker‑compose.yml for Next, Postgres, Redis; healthchecks.
   - README with one‑command bootstrap via `make up` (optional Makefile).

---

## File/Route Layout (App Router)
```
/app
  /(public)
    /page.tsx                # Landing
    /privacy/page.tsx
    /terms/page.tsx
    /blog/page.tsx           # Index
    /blog/[slug]/page.tsx
    /rss.xml/route.ts        # RSS feed
  /(auth)
    /signin/page.tsx
    /signup/page.tsx
    /reset/request/page.tsx
    /reset/[token]/page.tsx
    /sms/page.tsx            # magic link target
  /(app)
    /app/page.tsx            # Chatbot home (protected)
    /app/settings/page.tsx
/api
  /auth/[...nextauth]/route.ts
  /auth/sms/request/route.ts
  /blog/ingest/route.ts
  /stripe/checkout/route.ts
  /stripe/webhook/route.ts
/components/*                 # UI + SocialShare, Header, Footer
/lib/*                         # auth, stripe, openai, redis, hmac, csp, mail
/content/posts/*               # MDX source
/prisma/schema.prisma
```

---

## Prisma Schema (core tables)
- `User(id, email, emailVerified, passwordHash, name, image, phone, role)`
- `Account` (Auth.js)
- `Session` (Auth.js)
- `VerificationToken` (Auth.js)
- `LoginEvent(id, userId, provider, ip, userAgent, createdAt)`
- `Message(id, userId, role, content, createdAt)`
- `Subscription(userId, stripeCustomerId, stripeSubId, plan, status, currentPeriodEnd)`
- Seed script: create admin user and demo blog posts.

---

## Environment Variables (.env.example)
```
APP_NAME="Acme AI Wrapper"
APP_URL=http://localhost:3000
NODE_ENV=development
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate_a_strong_secret

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/app
REDIS_URL=redis://localhost:6379

GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

RESEND_API_KEY=...
EMAIL_FROM="Acme <no-reply@acme.dev>"

TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_FROM_NUMBER="+1XXXXXXXXXX"

STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

OPENAI_API_KEY=...
OPENAI_MODEL=gpt-4o-mini
SYSTEM_PROMPT="You are a helpful assistant for signed-in users."

BLOG_INGEST_SECRET=change_me
SENTRY_DSN=
SENTRY_ENABLED=false
JURISDICTION="New South Wales, Australia"
COMPANY_NAME="Your Company Pty Ltd"
CONTACT_EMAIL="support@example.com"
```

---

## Critical Implementation Details

### Auth.js Configuration
- Providers: Google, Credentials.
- Credentials sign‑in checks bcrypt hash; throttle failed attempts.
- Callbacks: `jwt`, `session` include `user.id` and `role`.
- SMS magic link:
  - Token payload: `{ sub: userId, iat, exp, nonce }` signed with `NEXTAUTH_SECRET`.
  - Store `nonce` in Redis; require match; delete on use.
  - URL: `${APP_URL}/auth/sms?token=...` handled by server action that validates and calls `signIn("credentials", { smsToken })` or a custom sign‑in method.

### Password Reset
- POST request creates signed token (JWT) with short expiry; persist one‑time key in Redis; send Resend email with link.
- Reset page validates token+Redis key; enforce password policy (min length, zxcvbn score >= 3); rotate sessions.

### Stripe
- Create customer on first checkout; store IDs.
- Webhook verifies signature, updates `Subscription` plan/status; idempotency keying.
- Billing Portal link on `/app/settings/billing`.

### Blog Ingest API
- Validate `X-API-Signature`: `hex(hmacSha256(secret, rawBody))`.
- If `slug` absent, slugify title; write MDX file with frontmatter; rebuild list; return `201` + URL.
- Rate‑limit by IP; log audit event.

### AI Chatbot
- Simple chat with streaming via fetch to `/api/openai/chat` or direct server action.
- Store messages; allow “Clear Conversation”.
- Respect per‑user token budget via env (e.g., `MAX_TOKENS_PER_DAY`).

### Security Headers (Middleware)
- CSP with nonces: script‑src 'self' 'nonce-...' https://js.stripe.com https://challenges.cloudflare.com; connect-src 'self' openai/stripe endpoints; frame-ancestors 'none'; base-uri 'self'.
- HSTS, X‑CTO, X‑Frame‑Options DENY, Referrer‑Policy strict‑origin‑when‑cross‑origin, Permissions‑Policy minimal.

### Rate Limiting
- Redis fixed window per IP for sign‑in, sign‑up, reset, ingest, and chatbot.

---

## UI/UX
- shadcn/ui components for forms, buttons, dialogs, toasts.
- Accessible forms with Zod + react-hook-form; inline errors.
- Light/dark theme toggle persisted in localStorage.
- SocialShare component accepts `url`, `title`, `tags`.

---

## Tests (write real tests)
- **Unit (Vitest):** utils (hmac, token), auth guards, zod schemas.
- **Integration:** blog ingest API (signature valid/invalid), password reset, SMS magic link.
- **E2E (Playwright):**
  - Sign up (credentials) → email reset → login
  - Google OAuth (mocked provider)
  - Request SMS magic link → visit link → authenticated
  - Access `/app` gated
  - Create Stripe Checkout (mock); webhook event (fixture) updates subscription
  - Blog post appears on `/blog`, members‑only gating works

---

## Deliverables
1. Full Next.js codebase with the structure above.
2. `README.md` including:
   - Prereqs, env setup, `pnpm i`, `pnpm prisma migrate dev`, `pnpm dev`.
   - How to configure Google OAuth, Resend, Twilio, Stripe, Sentry.
   - How to run Docker compose for Postgres/Redis.
   - How to run tests and e2e.
3. `.env.example` populated as above.
4. GitHub Actions workflow file(s).
5. Seed script creating admin and demo posts.

---

## Acceptance Criteria (must pass before completion)
- All listed routes exist and function; auth flows (credentials, Google, password reset, SMS magic link) verified in e2e.
- Stripe Checkout + webhook update `Subscription` correctly in dev.
- Blog ingest endpoint accepts signed POST and writes MDX; RSS feed renders.
- Privacy & Terms pages render with placeholders substituted at runtime from env.
- CSP + security headers active; basic rate limiting enforced.
- Lint/typecheck/test/Playwright CI all green on first run.

---

## Nice‑to‑Have (if time allows, behind flags)
- Email‑verification flow using Resend.
- Admin panel at `/app/admin` for users/posts (role‑gated).
- File storage provider abstraction for avatars (local/S3/R2).
- Simple analytics (PostHog) behind `ANALYTICS_ENABLED`.

---

## Build Commands & Conventions
- Use **pnpm**.
- Absolute imports via `@/`.
- Commit style Conventional Commits.
- Keep functions small; add JSDoc for server utilities.

**Now generate the full repository with the above spec.** Include all pages, API routes, Prisma schema, config files, and tests. Ensure the app runs locally with `pnpm dev` after `prisma migrate dev`. Provide seed data and pass CI out of the box.


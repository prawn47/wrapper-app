# AI Wrapper Starter

A production-ready Next.js 14 starter for AI micro-apps. Swap `.env` values and brand copy to launch secure experiences with authentication, billing, content, and an OpenAI chatbot out-of-the-box.

## Features
- **Authentication**: NextAuth v5 with Google OAuth, credentials (username/email), password reset, and Twilio SMS magic links. Prisma adapter persists sessions and accounts.
- **Security**: bcrypt hashing, Redis-backed rate limiting, signed tokens, audit logging, strict CSP/HSTS middleware, optional Sentry instrumentation.
- **Analytics**: Opt-in PostHog capture toggled with `ANALYTICS_ENABLED` to record page views without shipping extra code when disabled.
- **Content**: MDX blog (public + members), RSS feed, edge OG image generation, signed blog ingest API with HMAC validation.
- **AI Chatbot**: Streaming OpenAI chat with per-user history in Postgres, token budgeting in Redis, clear/retry/copy controls.
- **Billing**: Stripe Checkout + Billing Portal, subscription tracking, PRO/FREE plan enum, webhook handling.
- **User Settings**: Profile management, avatar upload (local dev storage), connected providers, marketing toggles, security log, password rotation.
- **DX & Quality**: Tailwind/shadcn UI, Zod validation, Vitest + Playwright scaffolding, ESLint, Prettier, Husky, GitHub Actions CI, Dockerfile + docker-compose, Makefile helper.

## Stack
- **Runtime**: Next.js 14 App Router (TypeScript) + pnpm
- **UI**: TailwindCSS, shadcn/ui, Framer Motion, next-themes
- **Auth**: NextAuth v5 (Auth.js) with Prisma adapter
- **Database**: Postgres + Prisma ORM
- **Cache**: Redis / Upstash (fallback to in-memory for tests)
- **Payments**: Stripe
- **Email/SMS**: Resend & Twilio
- **AI**: OpenAI Chat Completions

## Quick Start
### 1. Dependencies
- Node.js 18.18+
- pnpm 8+
- Docker (for Postgres/Redis)

### 2. Install & Configure
```bash
pnpm install
cp .env.example .env # fill in Google, Stripe, Resend, Twilio, OpenAI, etc.
# (Optional) Set NEXT_PUBLIC_POSTHOG_KEY + ANALYTICS_ENABLED=true to emit PostHog events
```

### 3. Bootstrap Services
```bash
# start Postgres + Redis
make up

# run migrations & seed admin user
pnpm prisma migrate dev
pnpm prisma db seed
```

### 4. Develop
```bash
pnpm dev
```
Visit `http://localhost:3000`. Default admin credentials: `admin@wrapper.dev` / `ChangeMe123!` (update immediately).

## Useful Scripts
| Command | Description |
|---------|-------------|
| `pnpm lint` | ESLint with Next config |
| `pnpm typecheck` | TypeScript project check |
| `pnpm test` | Vitest unit/integration suite |
| `pnpm e2e` | Playwright tests (`RUN_E2E=true` to enable) |
| `pnpm prisma migrate dev` | Create/apply local migrations |
| `pnpm prisma db seed` | Seed admin + subscription |
| `pnpm build` / `pnpm start` | Production build & serve |

## End-to-End Notes
Playwright specs are scaffolded with `RUN_E2E` guard. When a dev server is running (`pnpm dev`) set `RUN_E2E=true pnpm e2e` to execute full flows (auth, Stripe checkout, SMS). CI runs the suite in skip mode by default.

## Stripe & Webhooks
1. Create a Stripe webhook endpoint pointing to `/api/stripe/webhook` (test mode).
2. Set `STRIPE_WEBHOOK_SECRET` in `.env`.
3. Use `/api/stripe/checkout` to create subscription sessions and `/api/stripe/portal` to open the billing portal.

## Blog Ingest
Send signed POST requests:
```
POST /api/blog/ingest
X-API-Signature: hex(hmacSha256(BLOG_INGEST_SECRET, rawBody))
{
  "title": "Launch Notes",
  "content": "## Highlights\n- ...",
  "tags": ["release"],
  "isMembersOnly": true
}
```
Files are added/updated under `content/posts`, RSS is revalidated, and audit logs track activity.

## Testing Philosophy
- **Unit/Integration (Vitest)**: HMAC helpers, token lifecycle, password reset flow, SMS magic link route, blog ingest handler.
- **E2E (Playwright)**: Auth, Stripe, SMS flows (opt-in via `RUN_E2E`).
- **Pre-commit**: Husky runs `lint-staged` for formatting + lint.

## Deployment Checklist
1. Provision Postgres, Redis, and (optionally) Upstash/Cloud Redis.
2. Configure environment variables in hosting platform (see `.env.example`).
3. Run `pnpm prisma migrate deploy` and `pnpm prisma generate` during build.
4. Set Stripe webhook URL, Twilio verified numbers, Resend domain.
5. Enable Sentry by setting `SENTRY_ENABLED=true` & `SENTRY_DSN`.
6. (Optional) Toggle analytics via `ANALYTICS_ENABLED=true` and supply `NEXT_PUBLIC_POSTHOG_KEY` if you want PostHog instrumentation.
7. Review CSP directives in `middleware.ts` if adding external assets.

## Docker
- `Dockerfile`: multi-stage image building Next.js for production.
- `docker-compose.yml`: App + Postgres + Redis for local orchestration.

Build locally:
```bash
docker compose up --build
```

## Folder Structure
```
app/              # App Router routes & segments
components/       # Reusable UI + forms + chat
content/posts/    # MDX blog articles
lib/              # Auth, Stripe, Redis, mail, tokens, etc.
prisma/           # Schema, migrations, seed
public/           # Static assets + uploads
tests/            # Vitest + Playwright suites
```

## Contributing Workflow
- Follow Conventional Commits (`feat: ...`, `fix: ...`).
- Ensure `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass before pushing.
- Update documentation + `.env.example` whenever configuration changes.
- CI (`.github/workflows/ci.yml`) runs migrations, lint, typecheck, tests, and Playwright (skip-mode) on every PR.

## Support
Questions? Open an issue or email `support@example.com` (override via `CONTACT_EMAIL`).

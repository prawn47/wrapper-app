import type { Metadata } from 'next';
import { env } from '@/lib/env';
import { LandingHero } from '@/components/landing/landing-hero';

export const metadata: Metadata = {
  alternates: {
    canonical: '/'
  }
};

export default function LandingPage() {
  return (
    <div className="flex flex-col gap-24 pb-16">
      <LandingHero appName={env.APP_NAME} socialUrl={env.APP_URL} />

      <section className="container grid gap-8 rounded-3xl border bg-primary px-8 py-12 text-primary-foreground md:grid-cols-2 md:items-center">
        <div className="space-y-4">
          <h2 className="text-3xl font-semibold">Stripe and OpenAI ready out of the box.</h2>
          <p className="text-lg text-primary-foreground/80">
            Charge for access, deliver AI answers, and publish gated content with an audited trail of every sign-in.
            Seamless developer ergonomics thanks to pnpm, Prisma, Vitest, and Playwright.
          </p>
        </div>
        <div className="flex flex-col gap-3 text-sm font-medium">
          <span>✅ NextAuth v5 + Prisma Adapter</span>
          <span>✅ Twilio SMS & rate limiting via Redis</span>
          <span>✅ Stripe Checkout, Portal, and webhooks</span>
          <span>✅ MDX blog with members-only gating & RSS</span>
          <span>✅ Sentry, GitHub Actions CI, Docker, and seed scripts</span>
        </div>
      </section>
    </div>
  );
}

'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SocialShare } from '@/components/social-share';

const features = [
  {
    title: 'Auth built for trust',
    description:
      'Google OAuth, credentials, and SMS magic links with Redis throttling give users frictionless yet secure access.'
  },
  {
    title: 'Billing ready on day one',
    description:
      'Stripe Checkout and Billing Portal wired to Prisma models so you can launch paid plans when you are ready.'
  },
  {
    title: 'Content meets AI',
    description:
      'Publish MDX posts, gate premium articles, and deliver AI chat conversations tuned with your system prompt.'
  }
];

type Props = {
  appName: string;
  socialUrl: string;
};

export function LandingHero({ appName, socialUrl }: Props) {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="container grid gap-12 py-24 md:grid-cols-2 md:items-center">
          <div className="space-y-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                Launch AI products faster
              </span>
            </motion.div>
            <motion.h1
              className="text-4xl font-bold tracking-tight sm:text-5xl"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
            >
              {appName}: your production-ready AI wrapper starter.
            </motion.h1>
            <motion.p
              className="text-lg text-muted-foreground"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              Swap environment keys and copy, keep the enterprise scaffolding. Auth, billing, content, rate limits,
              observability—already wired so you can ship AI experiences in hours.
            </motion.p>
            <motion.div
              className="flex flex-wrap items-center gap-3"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
            >
              <Button size="lg" asChild>
                <Link href="/auth/signup">Create account</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="#features">Explore features</Link>
              </Button>
              <span className="text-sm text-muted-foreground">No config. Deployable today.</span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
            >
              <SocialShare url={socialUrl} title={appName} className="mt-4" />
            </motion.div>
          </div>
          <motion.div
            className="relative mx-auto w-full max-w-lg rounded-3xl border bg-card/80 p-8 shadow-xl"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Realtime GPT-4o mini</p>
                  <p className="text-lg font-semibold">AI Concierge</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-600">
                  Streaming
                </span>
              </div>
              <div className="space-y-3 rounded-xl bg-muted/60 p-4">
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-primary" />
                  <p className="text-sm text-muted-foreground">
                    “Deploy with confidence. Auth, billing, content, and observability are ready so you can focus on the
                    user experience.”
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-primary" />
                  <p className="text-sm text-muted-foreground">
                    “The SMS magic links and Resend flows are in place. Just drop in your API keys.”
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="features" className="container grid gap-12 md:grid-cols-3">
        {features.map((feature) => (
          <motion.div
            key={feature.title}
            className="rounded-2xl border bg-card/80 p-6 shadow-sm"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h3 className="text-xl font-semibold">{feature.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
          </motion.div>
        ))}
      </section>
    </>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Pricing'
};

const tiers = [
  {
    name: 'Free',
    price: '$0',
    description: 'Ideal for proof of concepts and internal demos.',
    features: ['500 AI messages/month', 'Credentials, Google, SMS login', 'MDX blog & RSS'],
    cta: 'Start for free',
    href: '/auth/signup'
  },
  {
    name: 'Pro',
    price: '$49',
    description: 'Launch-ready environment with premium support.',
    features: ['Unlimited AI conversations', 'Stripe subscription sync', 'Priority email + SMS alerts'],
    cta: 'Upgrade to Pro',
    href: '/app/settings/billing'
  }
];

export default function PricingPage() {
  return (
    <div className="container py-20">
      <div className="mx-auto mb-16 max-w-3xl text-center">
        <h1 className="text-4xl font-semibold">Simple pricing for production launches</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Every plan includes authentication, Stripe integration, rate limits, and observability. Upgrade when you
          need higher throughput and dedicated support.
        </p>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        {tiers.map((tier) => (
          <div key={tier.name} className="flex flex-col rounded-3xl border bg-card/70 p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold">{tier.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{tier.description}</p>
              <p className="mt-4 text-4xl font-bold">{tier.price}</p>
            </div>
            <ul className="mb-8 space-y-3 text-sm text-muted-foreground">
              {tier.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button asChild>
              <Link href={tier.href}>{tier.cta}</Link>
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

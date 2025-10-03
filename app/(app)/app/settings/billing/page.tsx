import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { UpgradeButton, BillingPortalButton } from '@/components/forms/billing-actions';

export default async function BillingSettingsPage() {
  const session = await auth();
  const subscription = await prisma.subscription.findUnique({ where: { userId: session!.user.id } });

  const isPro = subscription?.plan === 'PRO' && subscription.status === 'ACTIVE';

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-semibold">Billing</h1>
        <p className="text-muted-foreground">
          Manage your subscription, invoices, and payment methods.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Current plan</CardTitle>
          <CardDescription>Upgrade to unlock higher rate limits and priority support.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-semibold">{isPro ? 'Pro' : 'Free'}</h2>
              <Badge variant={isPro ? 'default' : 'secondary'}>{subscription?.status ?? 'INACTIVE'}</Badge>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {isPro
                ? `Renews on ${subscription?.currentPeriodEnd?.toLocaleDateString() ?? '—'}.`
                : 'Includes 500 AI messages per month and public blog access.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <UpgradeButton disabled={isPro} />
            <BillingPortalButton disabled={!subscription?.stripeCustomerId} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

'use client';

import { useTransition } from 'react';
import { Button } from '@/components/ui/button';

export function UpgradeButton({ disabled }: { disabled?: boolean }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      disabled={pending || disabled}
      onClick={() =>
        startTransition(async () => {
          const response = await fetch('/api/stripe/checkout', { method: 'POST' });
          const payload = await response.json();
          if (payload.url) {
            window.location.href = payload.url;
          }
        })
      }
    >
      {pending ? 'Redirecting…' : 'Upgrade to Pro'}
    </Button>
  );
}

export function BillingPortalButton({ disabled }: { disabled?: boolean }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="outline"
      disabled={pending || disabled}
      onClick={() =>
        startTransition(async () => {
          const response = await fetch('/api/stripe/portal', { method: 'POST' });
          const payload = await response.json();
          if (payload.url) {
            window.location.href = payload.url;
          }
        })
      }
    >
      {pending ? 'Opening…' : 'Open billing portal'}
    </Button>
  );
}

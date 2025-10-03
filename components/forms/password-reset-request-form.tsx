'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { requestPasswordResetAction } from '@/app/(auth)/auth/reset/request/actions';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

const initialState = {} as Awaited<ReturnType<typeof requestPasswordResetAction>>;

export function PasswordResetRequestForm() {
  const [state, formAction] = useFormState(requestPasswordResetAction, initialState);

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" placeholder="you@example.com" required />
        {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
        {state?.message && <p className="text-sm text-green-600">{state.message}</p>}
      </div>
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? 'Requesting…' : 'Send reset link'}
    </Button>
  );
}

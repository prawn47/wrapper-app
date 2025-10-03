'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { completePasswordResetAction } from '@/app/(auth)/auth/reset/[token]/actions';

type FormState = Awaited<ReturnType<typeof completePasswordResetAction>>;

export function PasswordResetForm({ token }: { token: string }) {
  const boundAction = completePasswordResetAction.bind(null, token);
  const [state, formAction] = useFormState<FormState, FormData>(boundAction, {} as FormState);

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="password">New password</Label>
        <Input id="password" name="password" type="password" placeholder="••••••••••" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm password</Label>
        <Input id="confirmPassword" name="confirmPassword" type="password" required />
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state?.message && <p className="text-sm text-green-600">{state.message}</p>}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? 'Updating…' : 'Update password'}
    </Button>
  );
}

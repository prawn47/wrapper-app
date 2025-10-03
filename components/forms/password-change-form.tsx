'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { changePasswordAction } from '@/app/(app)/app/settings/actions';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

type State = Awaited<ReturnType<typeof changePasswordAction>>;

export function PasswordChangeForm() {
  const [state, formAction] = useFormState<State, FormData>(changePasswordAction, {} as State);

  return (
    <form action={formAction} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="currentPassword">Current password</Label>
          <Input id="currentPassword" name="currentPassword" type="password" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="newPassword">New password</Label>
          <Input id="newPassword" name="newPassword" type="password" required />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="confirmNewPassword">Confirm password</Label>
          <Input id="confirmNewPassword" name="confirmNewPassword" type="password" required />
        </div>
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state?.success && <p className="text-sm text-green-600">Password updated successfully.</p>}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Updating…' : 'Update password'}
    </Button>
  );
}

'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { updateProfileAction } from '@/app/(app)/app/settings/actions';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

interface Props {
  name: string;
  email: string;
  phone: string | null;
  marketingOptIn: boolean;
}

type State = Awaited<ReturnType<typeof updateProfileAction>>;

export function ProfileForm({ name, email, phone, marketingOptIn }: Props) {
  const [state, action] = useFormState<State, FormData>(updateProfileAction, {} as State);
  const [marketing, setMarketing] = useState(marketingOptIn);

  return (
    <form action={action} className="space-y-6" encType="multipart/form-data">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" defaultValue={name ?? ''} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" value={email} disabled />
          <p className="text-xs text-muted-foreground">Email changes require support approval.</p>
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" defaultValue={phone ?? ''} placeholder="+15551234567" />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="avatar">Avatar</Label>
          <Input id="avatar" name="avatar" type="file" accept="image/png,image/jpeg" />
        </div>
      </div>
      <div className="flex items-center justify-between rounded-lg border p-4">
        <div>
          <Label htmlFor="marketingOptIn" className="text-base font-medium">
            Receive product updates
          </Label>
          <p className="text-sm text-muted-foreground">
            Occasional emails about new automations, billing changes, and community events.
          </p>
        </div>
        <Switch
          id="marketingOptIn"
          checked={marketing}
          onCheckedChange={(checked) => setMarketing(Boolean(checked))}
        />
      </div>
      <input type="hidden" name="marketingOptIn" value={marketing ? 'on' : ''} />
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state?.success && <p className="text-sm text-green-600">Profile updated.</p>}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Saving…' : 'Save changes'}
    </Button>
  );
}

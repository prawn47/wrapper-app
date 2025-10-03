'use client';

import { useState } from 'react';
import { z } from 'zod';
import { smsMagicSchema } from '@/lib/validations/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function SmsMagicForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    setError(null);
    const formData = new FormData(event.currentTarget);
    const phone = formData.get('phone');
    const parsed = smsMagicSchema.safeParse({ phone });
    if (!parsed.success) {
      setError('Enter a valid phone number in E.164 format.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch('/api/auth/sms/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data)
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? 'Unable to send SMS');
      }
      setMessage(payload.message ?? 'If an account exists, a magic link has been sent.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="phone">Phone number</Label>
        <Input id="phone" name="phone" placeholder="+15551234567" autoComplete="tel" required />
        <p className="text-sm text-muted-foreground">We&apos;ll text a one-time link that expires in 10 minutes.</p>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {message && <p className="text-sm text-green-600">{message}</p>}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Sending…' : 'Send magic link'}
      </Button>
    </form>
  );
}

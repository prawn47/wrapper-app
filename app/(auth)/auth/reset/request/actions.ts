'use server';

import { passwordResetRequestSchema } from '@/lib/validations/auth';
import { requestPasswordReset } from '@/lib/users';
import { enforceRateLimit } from '@/lib/rate-limit';

type State = {
  message?: string;
  error?: string;
};

export async function requestPasswordResetAction(_: State, form: FormData): Promise<State> {
  const email = form.get('email');
  const parsed = passwordResetRequestSchema.safeParse({ email });
  if (!parsed.success) {
    return { error: 'Provide a valid email address.' };
  }
  const limit = await enforceRateLimit({ identifier: `reset:${parsed.data.email.toLowerCase()}`, limit: 3, window: '10 m' });
  if (!limit.success) {
    return { error: 'Too many requests. Please try again shortly.' };
  }
  await requestPasswordReset(parsed.data.email);
  return {
    message: 'If an account exists for this email, a reset link will arrive shortly.'
  };
}

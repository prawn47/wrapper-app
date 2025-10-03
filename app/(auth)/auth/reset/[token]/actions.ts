'use server';

import { passwordResetSchema } from '@/lib/validations/auth';
import { resetPassword } from '@/lib/users';

type State = {
  message?: string;
  error?: string;
};

export async function completePasswordResetAction(token: string, _state: State, form: FormData): Promise<State> {
  const password = form.get('password');
  const confirmPassword = form.get('confirmPassword');
  const parsed = passwordResetSchema.safeParse({ password, confirmPassword });
  if (!parsed.success) {
    return { error: 'Passwords must match and meet the policy.' };
  }
  try {
    await resetPassword(token, parsed.data.password);
    return { message: 'Password updated. You may now sign in.' };
  } catch (error) {
    return { error: (error as Error).message };
  }
}

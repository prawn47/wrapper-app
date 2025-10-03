'use server';

import { z } from 'zod';
import { signUpSchema } from '@/lib/validations/auth';
import { createUserWithCredentials, throttleSignup } from '@/lib/users';

export async function registerUser(input: z.infer<typeof signUpSchema>) {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.flatten().fieldErrors
    };
  }
  const values = parsed.data;
  await throttleSignup(values.email);
  try {
    const user = await createUserWithCredentials({
      email: values.email,
      password: values.password,
      name: values.name,
      username: values.username,
      phone: values.phone,
      marketingOptIn: values.marketingOptIn
    });
    return { success: true, userId: user.id };
  } catch (error) {
    return {
      error: {
        form: [(error as Error).message]
      }
    };
  }
}

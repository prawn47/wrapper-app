import { z } from 'zod';

export const signUpSchema = z
  .object({
    name: z.string().min(2).max(60),
    username: z
      .string()
      .min(3)
      .regex(/^[a-z0-9-]+$/i, 'Username may contain letters, numbers, and dashes'),
    email: z.string().email(),
    password: z.string().min(12, 'Use at least 12 characters'),
    phone: z.string().regex(/^\+[1-9]\d{1,14}$/, 'Use E.164 format (+123456789)'),
    marketingOptIn: z.boolean().optional()
  })
  .refine((data) => !data.username.includes(' '), {
    message: 'Username cannot contain spaces',
    path: ['username']
  });

export const signInSchema = z.object({
  identifier: z.string().min(2),
  password: z.string().min(1)
});

export const passwordResetRequestSchema = z.object({
  email: z.string().email()
});

export const passwordResetSchema = z
  .object({
    password: z.string().min(12),
    confirmPassword: z.string().min(12)
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords must match',
    path: ['confirmPassword']
  });

export const smsMagicSchema = z.object({
  phone: z.string().regex(/^\+[1-9]\d{1,14}$/)
});

export const profileUpdateSchema = z.object({
  name: z.string().min(2).max(60),
  phone: z.string().regex(/^\+[1-9]\d{1,14}$/).nullable(),
  marketingOptIn: z.boolean(),
  image: z
    .union([z.string().url(), z.string().startsWith('/').max(200)])
    .nullable()
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(12),
    confirmNewPassword: z.string().min(12)
  })
  .refine((values) => values.newPassword === values.confirmNewPassword, {
    message: 'Passwords must match',
    path: ['confirmNewPassword']
  });

import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_NAME: z.string().default('Acme AI Wrapper'),
  APP_URL: z.string().url().default('http://localhost:3000'),
  NEXTAUTH_URL: z.string().url().optional(),
  NEXTAUTH_SECRET: z.string().min(32, 'NEXTAUTH_SECRET must be at least 32 characters'),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().optional(),
  UPSTASH_REDIS_REST_URL: z.string().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  RESEND_API_KEY: z.string().min(1),
  EMAIL_FROM: z.string().email(),
  TWILIO_ACCOUNT_SID: z.string().min(1),
  TWILIO_AUTH_TOKEN: z.string().min(1),
  TWILIO_FROM_NUMBER: z.string().min(1),
  STRIPE_SECRET_KEY: z.string().min(1),
  STRIPE_PUBLISHABLE_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().min(1),
  STRIPE_PRICE_PRO: z.string().min(1),
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_MODEL: z.string().default('gpt-4o-mini'),
  SYSTEM_PROMPT: z.string().default('You are a helpful assistant for signed-in users.'),
  BLOG_INGEST_SECRET: z.string().min(1),
  SENTRY_DSN: z.string().optional(),
  SENTRY_ENABLED: z
    .string()
    .optional()
    .transform((val) => val === 'true'),
  JURISDICTION: z.string().default('New South Wales, Australia'),
  COMPANY_NAME: z.string().default('Your Company Pty Ltd'),
  CONTACT_EMAIL: z.string().email(),
  MAX_TOKENS_PER_DAY: z
    .string()
    .optional()
    .transform((value) => (value ? Number(value) : undefined)),
  ANALYTICS_ENABLED: z
    .string()
    .optional()
    .transform((value) => value === 'true')
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration', parsed.error.flatten().fieldErrors);
  throw new Error('Invalid environment configuration');
}

export const env = parsed.data;

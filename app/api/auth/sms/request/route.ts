import { NextResponse } from 'next/server';
import { env } from '@/lib/env';
import { prisma } from '@/lib/prisma';
import { smsMagicSchema } from '@/lib/validations/auth';
import { createToken } from '@/lib/auth/tokens';
import { sendMagicLinkSms } from '@/lib/twilio';
import { enforceRateLimit } from '@/lib/rate-limit';
import { recordAudit } from '@/lib/audit-log';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const result = smsMagicSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded?.split(',')[0]?.trim() ?? 'unknown';

  const limit = await enforceRateLimit({ identifier: `sms:${ip}`, limit: 5, window: '10 m' });
  if (!limit.success) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }

  const phoneLimit = await enforceRateLimit({
    identifier: `sms:${result.data.phone}`,
    limit: 5,
    window: '10 m'
  });
  if (!phoneLimit.success) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }

  const user = await prisma.user.findUnique({ where: { phone: result.data.phone } });
  if (!user) {
    return NextResponse.json({ message: 'If an account exists, an SMS has been sent.' });
  }

  const { token } = await createToken({ userId: user.id, type: 'sms-magic', expiresIn: 60 * 10 });
  const url = `${env.APP_URL}/auth/sms?token=${encodeURIComponent(token)}`;
  await sendMagicLinkSms(result.data.phone, url);
  await recordAudit({ action: 'auth.sms.requested', userId: user.id, meta: {} });

  return NextResponse.json({ message: 'If an account exists, an SMS has been sent.' });
}

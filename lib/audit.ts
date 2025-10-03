import { headers } from 'next/headers';
import { prisma } from './prisma';

export async function recordLoginEvent({
  userId,
  provider
}: {
  userId: string;
  provider: string;
}) {
  try {
    const hdrs = headers();
    const ip = hdrs.get('x-forwarded-for') ?? hdrs.get('x-real-ip') ?? 'unknown';
    const userAgent = hdrs.get('user-agent') ?? 'unknown';
    await prisma.loginEvent.create({
      data: {
        userId,
        provider,
        ip,
        userAgent
      }
    });
  } catch (error) {
    console.error('Failed to record login event', error);
  }
}

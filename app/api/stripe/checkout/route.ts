import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { createCheckoutSession } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';

export async function POST() {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const subscription = await prisma.subscription.findUnique({ where: { userId: session.user.id } });
  if (subscription?.plan === 'PRO' && subscription.status === 'ACTIVE') {
    return NextResponse.json({ url: '/app/settings/billing?upgrade=already-active' });
  }

  const url = await createCheckoutSession({ userId: session.user.id, email: session.user.email });
  return NextResponse.json({ url });
}

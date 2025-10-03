import { NextResponse } from 'next/server';
import { handleStripeWebhook } from '@/lib/stripe';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const signature = request.headers.get('stripe-signature');
  const raw = Buffer.from(await request.arrayBuffer());
  try {
    await handleStripeWebhook(raw, signature);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook error', error);
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}

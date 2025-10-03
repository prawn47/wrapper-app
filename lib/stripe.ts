import Stripe from 'stripe';
import { prisma } from './prisma';
import { env } from './env';

export const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-04-10',
  appInfo: {
    name: env.APP_NAME,
    version: '0.1.0'
  }
});

export async function ensureStripeCustomer(userId: string, email: string) {
  const subscription = await prisma.subscription.findUnique({ where: { userId } });
  if (subscription?.stripeCustomerId) {
    return subscription.stripeCustomerId;
  }
  const customer = await stripe.customers.create({ email });
  await prisma.subscription.upsert({
    where: { userId },
    update: { stripeCustomerId: customer.id },
    create: {
      userId,
      stripeCustomerId: customer.id,
      plan: 'FREE',
      status: 'INACTIVE'
    }
  });
  return customer.id;
}

export async function createCheckoutSession({
  userId,
  email
}: {
  userId: string;
  email: string;
}) {
  const customerId = await ensureStripeCustomer(userId, email);
  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    billing_address_collection: 'auto',
    line_items: [
      {
        price: env.STRIPE_PRICE_PRO,
        quantity: 1
      }
    ],
    success_url: `${env.APP_URL}/app/settings/billing?upgrade=success`,
    cancel_url: `${env.APP_URL}/app/settings/billing?upgrade=cancel`,
    allow_promotion_codes: true
  });
  return session.url;
}

export async function createBillingPortal({ userId }: { userId: string }) {
  const subscription = await prisma.subscription.findUnique({ where: { userId } });
  if (!subscription?.stripeCustomerId) {
    throw new Error('Missing Stripe customer');
  }
  const portal = await stripe.billingPortal.sessions.create({
    customer: subscription.stripeCustomerId,
    return_url: `${env.APP_URL}/app/settings/billing`
  });
  return portal.url;
}

export async function handleStripeWebhook(rawBody: Buffer, signature: string | null) {
  if (!signature) {
    throw new Error('Missing signature');
  }
  const event = stripe.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      if (!session.customer || typeof session.customer !== 'string') break;
      const userSubscription = await prisma.subscription.findFirst({
        where: { stripeCustomerId: session.customer }
      });
      if (userSubscription) {
        await prisma.subscription.update({
          where: { id: userSubscription.id },
          data: {
            stripeSubId: session.subscription as string,
            status: 'ACTIVE',
            plan: 'PRO',
            currentPeriodEnd: session.expires_at ? new Date(session.expires_at * 1000) : null
          }
        });
      }
      break;
    }
    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice;
      if (typeof invoice.customer !== 'string') break;
      await prisma.subscription.updateMany({
        where: { stripeCustomerId: invoice.customer },
        data: { status: 'PAST_DUE' }
      });
      break;
    }
    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      if (typeof subscription.customer !== 'string') break;
      await prisma.subscription.updateMany({
        where: { stripeCustomerId: subscription.customer },
        data: { status: 'CANCELED', plan: 'FREE', stripeSubId: null }
      });
      break;
    }
    default:
      break;
  }
}

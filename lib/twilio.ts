import twilio from 'twilio';
import { env } from './env';

const client = twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN);

export async function sendMagicLinkSms(to: string, url: string) {
  await client.messages.create({
    to,
    from: env.TWILIO_FROM_NUMBER,
    body: `Sign in to ${env.APP_NAME}: ${url} (expires in 10 minutes)`
  });
}

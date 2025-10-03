import crypto from 'node:crypto';
import { env } from './env';

export function verifyHmacSignature(rawBody: string, signature?: string | null) {
  if (!signature) return false;
  const expected = crypto
    .createHmac('sha256', env.BLOG_INGEST_SECRET)
    .update(rawBody)
    .digest('hex');
  const expectedBuffer = Buffer.from(expected, 'hex');
  let provided: Buffer;
  try {
    provided = Buffer.from(signature, 'hex');
  } catch (error) {
    console.error('Invalid HMAC signature encoding', error);
    return false;
  }
  if (provided.length !== expectedBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(provided, expectedBuffer);
}

export function createHmacSignature(rawBody: string) {
  return crypto.createHmac('sha256', env.BLOG_INGEST_SECRET).update(rawBody).digest('hex');
}

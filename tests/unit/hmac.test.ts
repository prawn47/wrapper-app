import { describe, expect, it } from 'vitest';
import { createHmacSignature, verifyHmacSignature } from '@/lib/hmac';

describe('HMAC helpers', () => {
  it('creates matching signatures', () => {
    const body = JSON.stringify({ foo: 'bar' });
    const signature = createHmacSignature(body);
    expect(verifyHmacSignature(body, signature)).toBe(true);
  });

  it('fails for mismatched signature', () => {
    const body = JSON.stringify({ foo: 'bar' });
    createHmacSignature(body);
    expect(verifyHmacSignature(body, '123')).toBe(false);
  });
});

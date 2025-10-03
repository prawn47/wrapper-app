import { describe, expect, it } from 'vitest';
import { createToken, consumeToken } from '@/lib/auth/tokens';

const USER_ID = 'user_test_id';

describe('auth tokens', () => {
  it('creates and consumes single-use tokens', async () => {
    const { token } = await createToken({ userId: USER_ID, type: 'password-reset', expiresIn: 60 });
    const consumed = await consumeToken(token, 'password-reset');
    expect(consumed?.userId).toBe(USER_ID);
    const reused = await consumeToken(token, 'password-reset');
    expect(reused).toBeNull();
  });
});

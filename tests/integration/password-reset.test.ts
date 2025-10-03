import { describe, expect, it, vi, beforeEach } from 'vitest';

// Mock all dependencies using vi.doMock for dynamic imports
vi.doMock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      update: vi.fn()
    },
    session: {
      deleteMany: vi.fn()
    }
  }
}));

vi.doMock('@/lib/mail', () => ({
  sendPasswordResetEmail: vi.fn()
}));

vi.doMock('@/lib/auth/tokens', () => ({
  createToken: vi.fn().mockResolvedValue({ token: 'abc', nonce: '123' }),
  consumeToken: vi.fn().mockResolvedValue({ userId: 'user-1', nonce: '123' }),
  verifyToken: vi.fn().mockResolvedValue({ userId: 'user-1', nonce: '123' })
}));

vi.doMock('@/lib/audit-log', () => ({
  recordAudit: vi.fn().mockResolvedValue(undefined)
}));

const { prisma } = await import('@/lib/prisma');
const { sendPasswordResetEmail } = await import('@/lib/mail');
const { createToken, consumeToken } = await import('@/lib/auth/tokens');
const { requestPasswordReset, resetPassword } = await import('@/lib/users');

describe('password reset flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sends reset email when user exists', async () => {
    (prisma.user.findUnique as any).mockResolvedValue({ id: 'user-1', email: 'user@example.com' });
    await requestPasswordReset('user@example.com');
    expect(createToken).toHaveBeenCalled();
    expect(sendPasswordResetEmail).toHaveBeenCalledWith(
      'user@example.com',
      expect.stringContaining('/auth/reset/')
    );
  });

  it('does nothing when user missing', async () => {
    (prisma.user.findUnique as any).mockResolvedValue(null);
    await requestPasswordReset('missing@example.com');
    expect(createToken).not.toHaveBeenCalled();
  });

  it('resets password and clears sessions', async () => {
    await resetPassword('token', 'StrongPassword123!');
    expect(consumeToken).toHaveBeenCalledWith('token', 'password-reset');
    expect(prisma.session.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-1' } });
  });
});

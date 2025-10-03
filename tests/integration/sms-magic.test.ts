import { describe, expect, it, vi, beforeEach } from 'vitest';

// Mock all dependencies using vi.doMock for dynamic imports
vi.doMock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn()
    }
  }
}));

vi.doMock('@/lib/auth/tokens', () => ({
  createToken: vi.fn().mockResolvedValue({ token: 'sms-token', nonce: '123' })
}));

vi.doMock('@/lib/twilio', () => ({
  sendMagicLinkSms: vi.fn().mockResolvedValue(undefined)
}));

vi.doMock('@/lib/rate-limit', () => ({
  enforceRateLimit: vi.fn().mockResolvedValue({ success: true, pending: 4, reset: Date.now() + 600000 })
}));

vi.doMock('@/lib/audit-log', () => ({
  recordAudit: vi.fn().mockResolvedValue(undefined)
}));

vi.doMock('next/server', () => ({
  NextResponse: {
    json: vi.fn().mockImplementation((data: unknown, init?: ResponseInit) => ({
      json: () => Promise.resolve(data),
      status: init?.status ?? 200,
      headers: new Headers()
    }))
  }
}));

const { prisma } = await import('@/lib/prisma');
const { sendMagicLinkSms } = await import('@/lib/twilio');
const { POST } = await import('@/app/api/auth/sms/request/route');

describe('POST /api/auth/sms/request', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sends SMS when user exists', async () => {
    (prisma.user.findUnique as any).mockResolvedValue({ id: 'user-1' });
    const request = new Request('http://localhost/api/auth/sms/request', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '127.0.0.1' },
      body: JSON.stringify({ phone: '+15551230000' })
    });
    const response = await POST(request);
    expect(response.status).toBe(200);
    expect(sendMagicLinkSms).toHaveBeenCalled();
  });

  it('does not leak user existence', async () => {
    (prisma.user.findUnique as any).mockResolvedValue(null);
    const request = new Request('http://localhost/api/auth/sms/request', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: '+15551230000' })
    });
    const response = await POST(request);
    expect(response.status).toBe(200);
    expect(sendMagicLinkSms).not.toHaveBeenCalled();
  });
});

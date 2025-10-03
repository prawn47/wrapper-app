import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it, afterEach, vi } from 'vitest';

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn().mockResolvedValue(undefined)
}));

vi.mock('next/server', () => ({
  NextResponse: {
    json: vi.fn().mockImplementation((data: unknown, init?: ResponseInit) => ({
      json: () => Promise.resolve(data),
      status: init?.status ?? 200,
      headers: new Headers()
    }))
  }
}));

vi.mock('@/lib/rate-limit', () => ({
  enforceRateLimit: vi.fn().mockResolvedValue({ success: true, pending: 2, reset: Date.now() + 60000 })
}));

vi.mock('@/lib/audit-log', () => ({
  recordAudit: vi.fn().mockResolvedValue(undefined)
}));

import { POST } from '@/app/api/blog/ingest/route';
import { createHmacSignature } from '@/lib/hmac';

const postsDir = path.join(process.cwd(), 'content', 'posts');
const testSlug = 'api-generated-post';
const testFile = path.join(postsDir, `${testSlug}.mdx`);

afterEach(async () => {
  try {
    await fs.unlink(testFile);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw error;
    }
  }
});

describe('POST /api/blog/ingest', () => {
  it('accepts valid signatures and writes file', async () => {
    const body = {
      title: 'API Generated Post',
      content: 'Hello world from API',
      isMembersOnly: false,
      tags: ['api']
    };
    const raw = JSON.stringify(body);
    const signature = createHmacSignature(raw);
    const request = new Request('http://localhost/api/blog/ingest', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-signature': signature
      },
      body: raw
    });

    const response = await POST(request);
    expect(response.status).toBe(201);
    const payload = await response.json();
    expect(payload.slug).toBeDefined();
    const fileExists = await fs
      .access(path.join(postsDir, `${payload.slug}.mdx`))
      .then(() => true)
      .catch(() => false);
    expect(fileExists).toBe(true);
  });

  it('rejects invalid signatures', async () => {
    const raw = JSON.stringify({ title: 'Bad', content: 'nope' });
    const request = new Request('http://localhost/api/blog/ingest', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-signature': 'invalid'
      },
      body: raw
    });
    const response = await POST(request);
    expect(response.status).toBe(401);
  });
});

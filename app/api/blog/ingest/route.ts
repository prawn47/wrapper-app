import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { blogIngestSchema } from '@/lib/validations/blog';
import { verifyHmacSignature } from '@/lib/hmac';
import { upsertBlogPost } from '@/lib/blog';
import { env } from '@/lib/env';
import { enforceRateLimit } from '@/lib/rate-limit';
import { recordAudit } from '@/lib/audit-log';

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get('x-api-signature');

  if (!verifyHmacSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded?.split(',')[0]?.trim() ?? 'unknown';
  const limit = await enforceRateLimit({ identifier: `blog-ingest:${ip}`, limit: 3, window: '60 s' });
  if (!limit.success) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch (error) {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const result = blogIngestSchema.safeParse(payload);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  const { title, slug, content, tags, isMembersOnly, publishedAt, excerpt } = result.data;

  const normalizedExcerpt = excerpt ?? content.slice(0, 160);

  const canonicalSlug = await upsertBlogPost({
    title,
    slug,
    excerpt: normalizedExcerpt,
    content,
    tags,
    isMembersOnly,
    publishedAt
  });

  revalidatePath('/blog');
  revalidatePath(`/blog/${canonicalSlug}`);

  await recordAudit({ action: 'blog.ingest', meta: { ip, slug: canonicalSlug } });

  return NextResponse.json(
    {
      slug: canonicalSlug,
      url: `${env.APP_URL}/blog/${canonicalSlug}`
    },
    { status: 201 }
  );
}

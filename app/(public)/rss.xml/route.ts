import { NextResponse } from 'next/server';
import { env } from '@/lib/env';
import { getBlogIndex } from '@/lib/blog';

export const revalidate = 60;

export async function GET() {
  const posts = await getBlogIndex();
  const items = posts
    .map((post) => {
      return `
        <item>
          <title><![CDATA[${post.title}]]></title>
          <link>${env.APP_URL}/blog/${post.slug}</link>
          <guid>${env.APP_URL}/blog/${post.slug}</guid>
          <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
          <description><![CDATA[${post.excerpt}]]></description>
        </item>
      `;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
  <rss version="2.0">
    <channel>
      <title>${env.APP_NAME} Blog</title>
      <link>${env.APP_URL}</link>
      <description>Updates and product playbooks from ${env.APP_NAME}</description>
      ${items}
    </channel>
  </rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate'
    }
  });
}

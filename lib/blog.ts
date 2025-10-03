import fs from 'node:fs/promises';
import path from 'node:path';
import { compileMDX } from 'next-mdx-remote/rsc';
import readingTime from 'reading-time';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import slugify from 'slugify';
import matter from 'gray-matter';
import { env } from './env';

type Frontmatter = {
  title: string;
  slug?: string;
  excerpt?: string;
  tags?: string[];
  publishedAt?: string;
  isMembersOnly?: boolean;
};

const postsDir = path.join(process.cwd(), 'content', 'posts');

export type BlogListItem = {
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  publishedAt: string;
  isMembersOnly: boolean;
  readingTime: string;
};

export async function getBlogIndex(): Promise<BlogListItem[]> {
  const files = await fs.readdir(postsDir);
  const items = await Promise.all(
    files
      .filter((file) => file.endsWith('.mdx') || file.endsWith('.md'))
      .map(async (file) => {
        const fullPath = path.join(postsDir, file);
        const raw = await fs.readFile(fullPath, 'utf8');
        const source = applyPlaceholders(raw);
        const { data } = matter(source);
        const fm = normalizeFrontmatter(data as Frontmatter, file);
        return {
          title: fm.title,
          slug: fm.slug,
          excerpt: applyPlaceholders(fm.excerpt),
          tags: fm.tags,
          publishedAt: fm.publishedAt,
          isMembersOnly: fm.isMembersOnly,
          readingTime: readingTime(source).text
        } satisfies BlogListItem;
      })
  );

  return items.sort((a, b) => (a.publishedAt > b.publishedAt ? -1 : 1));
}

export async function getBlogPost(slug: string) {
  const filePath = path.join(postsDir, `${slug}.mdx`);
  const raw = await fs.readFile(filePath, 'utf8');
  const file = applyPlaceholders(raw);
  const { content, frontmatter } = await compileMDX({
    source: file,
    options: {
      parseFrontmatter: true,
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeSanitize]
      }
    }
  });

  const normalized = normalizeFrontmatter(frontmatter as Frontmatter, `${slug}.mdx`);

  return {
    content,
    meta: {
      title: normalized.title,
      slug: normalized.slug,
      excerpt: normalized.excerpt,
      tags: normalized.tags,
      publishedAt: normalized.publishedAt,
      isMembersOnly: normalized.isMembersOnly,
      readingTime: readingTime(file).text
    }
  };
}

export async function upsertBlogPost(data: Frontmatter & { content: string }) {
  const normalized = normalizeFrontmatter(data, data.slug ?? data.title);
  const body = matter.stringify(data.content, {
    title: normalized.title,
    slug: normalized.slug,
    excerpt: normalized.excerpt,
    tags: normalized.tags,
    publishedAt: normalized.publishedAt,
    isMembersOnly: normalized.isMembersOnly
  });
  await fs.writeFile(path.join(postsDir, `${normalized.slug}.mdx`), body, 'utf8');
  return normalized.slug;
}

function normalizeFrontmatter(data: Frontmatter, fallback: string) {
  const slug = data.slug
    ? sanitizeSlug(data.slug)
    : sanitizeSlug(path.parse(fallback).name || data.title || 'post');
  return {
    title: data.title ?? 'Untitled Post',
    slug,
    excerpt: data.excerpt ?? 'Stay tuned for more details.',
    tags: data.tags ?? [],
    publishedAt: data.publishedAt ?? new Date().toISOString(),
    isMembersOnly: Boolean(data.isMembersOnly)
  } satisfies Required<Omit<Frontmatter, 'slug'>> & { slug: string };
}

function sanitizeSlug(value: string) {
  return slugify(value, { lower: true, strict: true });
}

function applyPlaceholders(markdown: string) {
  return markdown
    .replaceAll('{{APP_NAME}}', env.APP_NAME)
    .replaceAll('{{COMPANY_NAME}}', env.COMPANY_NAME)
    .replaceAll('{{CONTACT_EMAIL}}', env.CONTACT_EMAIL)
    .replaceAll('{{JURISDICTION}}', env.JURISDICTION);
}

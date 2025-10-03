import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { getBlogPost } from '@/lib/blog';
import { env } from '@/lib/env';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SocialShare } from '@/components/social-share';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getBlogPost(params.slug).catch(() => null);
  if (!post) {
    return { title: 'Post not found' };
  }
  return {
    title: post.meta.title,
    description: post.meta.excerpt,
    openGraph: {
      title: post.meta.title,
      description: post.meta.excerpt,
      url: `${env.APP_URL}/blog/${post.meta.slug}`,
      images: [
        {
          url: `/api/og?title=${encodeURIComponent(post.meta.title)}`,
          width: 1200,
          height: 630
        }
      ]
    }
  };
}

export default async function BlogPostPage({ params }: Props) {
  const session = await auth();
  const post = await getBlogPost(params.slug).catch(() => null);
  if (!post) {
    notFound();
  }
  const article = post;
  const isAuthenticated = Boolean(session?.user);
  const isLocked = article.meta.isMembersOnly && !isAuthenticated;

  return (
    <article className="container prose max-w-3xl py-16 dark:prose-invert">
      <header className="not-prose mb-8 space-y-3">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <time dateTime={article.meta.publishedAt}>
            {new Date(article.meta.publishedAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </time>
          <span>{article.meta.readingTime}</span>
          {article.meta.isMembersOnly && <Badge variant="secondary">Members-only</Badge>}
        </div>
        <h1 className="text-4xl font-bold leading-tight">{article.meta.title}</h1>
        <p className="text-lg text-muted-foreground">{article.meta.excerpt}</p>
        <SocialShare
          url={`${env.APP_URL}/blog/${article.meta.slug}`}
          title={article.meta.title}
          className="text-sm text-muted-foreground"
        />
      </header>
      {isLocked ? (
        <div className="not-prose rounded-2xl border bg-muted/30 p-6 text-center">
          <h2 className="text-2xl font-semibold">Members-only insight</h2>
          <p className="mt-2 text-muted-foreground">
            Sign in to unlock premium briefings, tactical guides, and infrastructure templates.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/auth/signin">Sign in</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/auth/signup">Create account</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="prose dark:prose-invert">
          {article.content}
        </div>
      )}
    </article>
  );
}

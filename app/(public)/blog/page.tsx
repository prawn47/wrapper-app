import type { Metadata } from 'next';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { getBlogIndex } from '@/lib/blog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Blog'
};

export default async function BlogIndexPage() {
  const [session, posts] = await Promise.all([auth(), getBlogIndex()]);
  const isAuthenticated = Boolean(session?.user);

  return (
    <div className="container py-16">
      <div className="mb-12 max-w-3xl space-y-4">
        <h1 className="text-4xl font-bold">Product updates & playbooks</h1>
        <p className="text-lg text-muted-foreground">
          Thoughtful guidance on shipping trustworthy AI products, managing onboarding, and turning feedback into
          roadmap velocity.
        </p>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        {posts.map((post) => (
          <article key={post.slug} className="flex flex-col justify-between rounded-2xl border bg-card/80 p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <time dateTime={post.publishedAt}>
                  {new Date(post.publishedAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </time>
                <span>{post.readingTime}</span>
                {post.isMembersOnly && <Badge variant="secondary">Members</Badge>}
              </div>
              <h2 className="text-2xl font-semibold">{post.title}</h2>
              <p className="text-muted-foreground">{post.excerpt}</p>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="mt-6">
              {post.isMembersOnly && !isAuthenticated ? (
                <Button asChild>
                  <Link href="/auth/signup">Become a member</Link>
                </Button>
              ) : (
                <Button variant="ghost" asChild>
                  <Link href={`/blog/${post.slug}`}>Read article</Link>
                </Button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

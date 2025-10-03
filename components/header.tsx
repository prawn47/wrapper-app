import Link from 'next/link';
import { auth } from '@/lib/auth';
import { Logo } from './logo';
import { Button } from './ui/button';
import { ThemeToggle } from './theme-toggle';
import { SignOutButton } from './sign-out-button';

export async function SiteHeader() {
  const session = await auth();
  const isAuthenticated = Boolean(session?.user?.id);

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Logo className="text-lg" />
        <nav className="flex items-center gap-4">
          <Link href="/blog" className="hidden text-sm font-medium text-muted-foreground transition hover:text-foreground md:block">
            Blog
          </Link>
          <Link href="/pricing" className="hidden text-sm font-medium text-muted-foreground transition hover:text-foreground md:block">
            Pricing
          </Link>
          <ThemeToggle />
          {isAuthenticated ? (
            <>
              <Link href="/app" className="hidden md:block">
                <Button variant="ghost">Dashboard</Button>
              </Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link href="/auth/signin" className="hidden md:block">
                <Button variant="ghost">Sign in</Button>
              </Link>
              <Link href="/auth/signup">
                <Button>Get started</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

import Link from 'next/link';
import { env } from '@/lib/env';

export function SiteFooter() {
  const contactEmail = env.CONTACT_EMAIL;
  return (
    <footer className="border-t bg-muted/30">
      <div className="container flex flex-col gap-4 py-8 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} {env.APP_NAME}.</p>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-foreground">
            Terms
          </Link>
          <a href={`mailto:${contactEmail}`} className="hover:text-foreground">
            Contact
          </a>
          <Link href="/rss.xml" className="hover:text-foreground">
            RSS
          </Link>
        </div>
      </div>
    </footer>
  );
}

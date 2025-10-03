import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Inter } from 'next/font/google';
import { cn } from '@/lib/utils';
import { env } from '@/lib/env';
import { auth } from '@/lib/auth';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthSessionProvider } from '@/components/session-provider';
import { SiteHeader } from '@/components/header';
import { SiteFooter } from '@/components/footer';
import { ToasterProvider } from '@/components/ui/toaster';
import { AnalyticsProvider } from '@/components/analytics-provider';
import '@/app/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: `${env.APP_NAME} · Production Ready AI Wrapper`,
    template: `%s · ${env.APP_NAME}`
  },
  description:
    'A production-ready AI SaaS wrapper with authentication, billing, content, and chatbot experiences.',
  metadataBase: new URL(env.APP_URL),
  openGraph: {
    title: env.APP_NAME,
    description:
      'Ship AI micro-apps fast with a secure, batteries-included Next.js starter supporting auth, billing, blog, and chatbot.',
    url: env.APP_URL,
    siteName: env.APP_NAME,
    images: [{ url: `/api/og?title=${encodeURIComponent(env.APP_NAME)}`, width: 1200, height: 630 }]
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@example',
    title: env.APP_NAME,
    description: 'Flexible AI SaaS wrapper ready for production deploys.'
  }
};

export const viewport: Viewport = {
  themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#111827' }, { color: '#fafafa' }]
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST;
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(inter.className, 'min-h-screen bg-background font-sans antialiased')}> 
        <AuthSessionProvider session={session}>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <div className="flex min-h-screen flex-col">
              <SiteHeader />
              <main className="flex-1">{children}</main>
              <SiteFooter />
            </div>
            <ToasterProvider />
            <AnalyticsProvider enabled={Boolean(env.ANALYTICS_ENABLED)} apiKey={posthogKey} host={posthogHost} />
          </ThemeProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}

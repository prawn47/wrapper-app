import Link from 'next/link';
import { cn } from '@/lib/utils';
import { env } from '@/lib/env';

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn('flex items-center gap-2 font-semibold', className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        AI
      </span>
      <span>{env.APP_NAME}</span>
    </Link>
  );
}

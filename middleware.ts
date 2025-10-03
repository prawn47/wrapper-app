import type { NextRequest } from 'next/server';
import { withSecurityHeaders } from '@/lib/security-headers';

export function middleware(request: NextRequest) {
  return withSecurityHeaders(request);
}

export const config = {
  matcher: ['/((?!_next|.*\..*).*)']
};

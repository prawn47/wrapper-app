import type { NextAuthConfig } from 'next-auth';
import Google from 'next-auth/providers/google';
import Credentials from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from '@/lib/prisma';
import { env } from '@/lib/env';
import { verifyPassword } from './password';
import { consumeToken } from './tokens';
import { redis } from '@/lib/redis';
import { recordLoginEvent } from '@/lib/audit';
import { enforceRateLimit } from '@/lib/rate-limit';

const useSecureCookies = env.NODE_ENV === 'production';
const SESSION_LIMIT_KEY = 'auth:credential:attempt:';

export const authConfig: NextAuthConfig = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: 'database',
    maxAge: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 4
  },
  trustHost: true,
  useSecureCookies,
  cookies: {
    sessionToken: {
      name: useSecureCookies ? '__Secure-next-auth.session-token' : 'next-auth.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: useSecureCookies
      }
    }
  },
  providers: [
    Google({
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET
    }),
    Credentials({
      name: 'Credentials',
      credentials: {
        identifier: { label: 'Email or Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
        smsToken: { label: 'SMS Token', type: 'text' }
      },
      async authorize(credentials) {
        if (!credentials) {
          return null;
        }
        const identifier = (credentials.identifier as string)?.toLowerCase();
        const password = credentials.password as string;
        const smsToken = credentials.smsToken as string;

        if (smsToken) {
          const result = await consumeToken(smsToken, 'sms-magic');
          if (!result) {
            throw new Error('Invalid or expired SMS token');
          }
          const user = await prisma.user.findUnique({ where: { id: result.userId } });
          if (!user) {
            throw new Error('User not found');
          }
          return {
            id: user.id,
            email: user.email,
            name: user.name ?? undefined,
            role: user.role
          };
        }

        if (!identifier || !password) {
          throw new Error('Missing credentials');
        }

        const limitKey = `${SESSION_LIMIT_KEY}${identifier}`;
        const limit = await enforceRateLimit({ identifier: limitKey, limit: 5, window: '300 s' });
        if (!limit.success) {
          throw new Error('Too many attempts. Please try again later.');
        }

        const user = await prisma.user.findFirst({
          where: {
            OR: [{ email: identifier }, { username: identifier }]
          }
        });

        if (!user || !user.passwordHash) {
          throw new Error('Invalid credentials');
        }

        const valid = await verifyPassword(password, user.passwordHash);
        if (!valid) {
          throw new Error('Invalid credentials');
        }

        await redis.del(limitKey);

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
          role: user.role
        };
      }
    })
  ],
  callbacks: {
    async session({ session, user, token }) {
      if (token && session.user) {
        session.user.id = token.sub ?? session.user.id;
        session.user.role = (token.role as string) ?? session.user.role;
        session.user.image = (token.picture as string | undefined) ?? session.user.image;
      } else if (user && session.user) {
        session.user.id = user.id;
        session.user.role = user.role;
      }
      return session;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.sub = user.id;
        token.role = (user as { role?: string }).role ?? 'USER';
      }
      if (account) {
        token.lastSignInProvider = account.provider;
      }
      return token;
    },
    async signIn({ account, user, profile }) {
      if (!user?.email) {
        return false;
      }
      await recordLoginEvent({
        userId: user.id!,
        provider: (account?.provider as string) ?? 'credentials'
      });
      return true;
    }
  },
  events: {
    async createUser({ user }) {
      if (!user.email || !user.id) return;
      await prisma.subscription.upsert({
        where: { userId: user.id },
        update: {},
        create: {
          userId: user.id,
          plan: 'FREE',
          status: 'INACTIVE'
        }
      });
    }
  }
};

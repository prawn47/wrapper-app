import zxcvbn from 'zxcvbn';
import { prisma } from './prisma';
import { hashPassword, verifyPassword } from './auth/password';
import { sendWelcomeEmail, sendPasswordResetEmail } from './mail';
import { createToken, consumeToken } from './auth/tokens';
import { env } from './env';
import { redis } from './redis';
import { recordAudit } from './audit-log';

const SIGN_UP_RATE_LIMIT = 5;
const RATE_LIMIT_WINDOW_SECONDS = 60 * 10;

export async function createUserWithCredentials({
  email,
  password,
  name,
  username,
  phone,
  marketingOptIn
}: {
  email: string;
  password: string;
  name: string;
  username: string;
  phone: string;
  marketingOptIn?: boolean;
}) {
  const passwordStrength = zxcvbn(password);
  if (passwordStrength.score < 3) {
    throw new Error('Choose a stronger password. Include length, numbers, and symbols.');
  }

  const duplicateEmail = await prisma.user.findUnique({ where: { email } });
  if (duplicateEmail) {
    throw new Error('Email already registered');
  }

  const duplicateUsername = await prisma.user.findUnique({ where: { username } });
  if (duplicateUsername) {
    throw new Error('Username already taken');
  }

  const duplicatePhone = await prisma.user.findUnique({ where: { phone } });
  if (duplicatePhone) {
    throw new Error('Phone already registered');
  }

  const hashed = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      passwordHash: hashed,
      name,
      username: username.toLowerCase(),
      phone,
      marketingOptIn: Boolean(marketingOptIn)
    }
  });

  await prisma.subscription.create({
    data: {
      userId: user.id,
      plan: 'FREE',
      status: 'INACTIVE'
    }
  });

  await sendWelcomeEmail(user.email, user.name ?? undefined);
  await recordAudit({ action: 'user.created', userId: user.id, meta: { email: user.email } });

  return user;
}

export async function requestPasswordReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) {
    return;
  }
  const { token } = await createToken({ userId: user.id, type: 'password-reset', expiresIn: 60 * 15 });
  const resetUrl = `${env.APP_URL}/auth/reset/${encodeURIComponent(token)}`;
  await sendPasswordResetEmail(user.email, resetUrl);
  await recordAudit({ action: 'user.reset.requested', userId: user.id, meta: {} });
}

export async function resetPassword(token: string, newPassword: string) {
  const result = await consumeToken(token, 'password-reset');
  if (!result) {
    throw new Error('Invalid or expired reset token');
  }

  const passwordStrength = zxcvbn(newPassword);
  if (passwordStrength.score < 3) {
    throw new Error('Choose a stronger password');
  }

  const hashed = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: result.userId },
    data: { passwordHash: hashed }
  });
  await prisma.session.deleteMany({ where: { userId: result.userId } });
  await recordAudit({ action: 'user.reset.completed', userId: result.userId, meta: {} });
}

export async function changePassword({
  userId,
  currentPassword,
  newPassword
}: {
  userId: string;
  currentPassword: string;
  newPassword: string;
}) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.passwordHash) {
    throw new Error('Password login not configured');
  }
  const valid = await verifyPassword(currentPassword, user.passwordHash);
  if (!valid) {
    throw new Error('Current password is incorrect');
  }
  const strength = zxcvbn(newPassword);
  if (strength.score < 3) {
    throw new Error('Choose a stronger password');
  }
  const hashed = await hashPassword(newPassword);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash: hashed } });
  await prisma.session.deleteMany({ where: { userId } });
  await recordAudit({ action: 'user.password.changed', userId, meta: {} });
}

export async function updateUserProfile({
  userId,
  name,
  phone,
  marketingOptIn,
  image
}: {
  userId: string;
  name: string;
  phone: string | null;
  marketingOptIn: boolean;
  image: string | null;
}) {
  await prisma.user.update({
    where: { id: userId },
    data: {
      name,
      phone,
      marketingOptIn,
      image
    }
  });
  await recordAudit({ action: 'user.profile.updated', userId, meta: { marketingOptIn } });
}

export async function throttleSignup(identifier: string) {
  const key = `signup:${identifier}`;
  const attempts = Number((await redis.get(key)) ?? '0');
  if (attempts >= SIGN_UP_RATE_LIMIT) {
    throw new Error('Too many sign-up attempts. Please try again later.');
  }
  await redis.set(key, String(attempts + 1), 'EX', RATE_LIMIT_WINDOW_SECONDS);
}

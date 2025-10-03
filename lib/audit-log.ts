import type { Prisma } from '@prisma/client';
import { prisma } from './prisma';

export async function recordAudit({
  userId,
  action,
  meta
}: {
  userId?: string;
  action: string;
  meta: Prisma.InputJsonValue;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        meta
      }
    });
  } catch (error) {
    console.error('Failed to record audit log', error);
  }
}

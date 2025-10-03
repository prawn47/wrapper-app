import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth/password';

async function main() {
  const email = 'admin@wrapper.dev';
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.info('Seed skipped: admin already exists.');
    return;
  }
  const passwordHash = await hashPassword('ChangeMe123!');
  const admin = await prisma.user.create({
    data: {
      email,
      name: 'Admin',
      username: 'admin',
      passwordHash,
      role: 'ADMIN',
      phone: '+15550000000'
    }
  });

  await prisma.subscription.create({
    data: {
      userId: admin.id,
      plan: 'PRO',
      status: 'ACTIVE'
    }
  });

  console.info('Seeded admin user admin@wrapper.dev with password ChangeMe123!');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

/**
 * Non-destructive demo-account seeder: UPSERTS one fictional demo
 * student and one fictional demo administrator without touching any
 * other row. Safe to run on a database full of real requests.
 *
 * Run:  npm run db:seed-demo-accounts
 *
 * Credentials are FICTIONAL and for local development only — change or
 * delete these accounts before any real deployment.
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEMO_ACCOUNTS = [
  {
    email: 'student@campuscare-demo.example',
    studentNumber: '2200000',
    name: 'Demo Student',
    campus: 'Main Campus',
    programme: 'BSc Computer Science',
    role: 'STUDENT' as const,
    password: 'DemoStudent1',
  },
  {
    email: 'admin@campuscare-demo.example',
    studentNumber: '0000000',
    name: 'Demo Administrator',
    campus: 'Main Campus',
    programme: 'Staff',
    role: 'ADMIN' as const,
    password: 'DemoAdmin1',
  },
];

async function main() {
  for (const account of DEMO_ACCOUNTS) {
    const passwordHash = await bcrypt.hash(account.password, 10);
    const { password: _plain, ...profile } = account;

    // Match by email first, then by student number (an account seeded
    // by an older version may exist with the same student number).
    const existing =
      (await prisma.user.findUnique({ where: { email: profile.email } })) ??
      (await prisma.user.findUnique({
        where: { studentNumber: profile.studentNumber },
      }));

    if (existing) {
      await prisma.user.update({
        where: { id: existing.id },
        data: { ...profile, passwordHash },
      });
      console.log(`Updated demo ${profile.role}: ${profile.email}`);
    } else {
      await prisma.user.create({ data: { ...profile, passwordHash } });
      console.log(`Created demo ${profile.role}: ${profile.email}`);
    }
  }
  console.log('Done — no other rows were modified.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

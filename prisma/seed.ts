import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import {
  MembershipRole,
  PrismaClient,
} from '../src/generated/prisma/client.ts';

const USER_ID = '11111111-1111-4111-8111-111111111111';
const ORGANIZATION_ID = '22222222-2222-4222-8222-222222222222';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is required');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main(): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.organization.upsert({
      where: { id: ORGANIZATION_ID },
      update: { name: 'OncoTrace Test Organization' },
      create: {
        id: ORGANIZATION_ID,
        name: 'OncoTrace Test Organization',
      },
    });

    await tx.user.upsert({
      where: { id: USER_ID },
      update: {
        email: 'test@example.com',
        displayName: 'Test User',
      },
      create: {
        id: USER_ID,
        email: 'test@example.com',
        displayName: 'Test User',
      },
    });

    await tx.membership.upsert({
      where: {
        organizationId_userId: {
          organizationId: ORGANIZATION_ID,
          userId: USER_ID,
        },
      },
      update: { role: MembershipRole.OWNER },
      create: {
        organizationId: ORGANIZATION_ID,
        userId: USER_ID,
        role: MembershipRole.OWNER,
      },
    });
  });

  console.log('Seeded organization, user, and membership.');
}

main()
  .catch((error: unknown) => {
    console.error('Failed to seed database:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const initialTables = [
  { id: 'table-1',  number: 1,  seats: 2,  status: 'AVAILABLE' },
  { id: 'table-2',  number: 2,  seats: 2,  status: 'AVAILABLE' },
  { id: 'table-3',  number: 3,  seats: 4,  status: 'AVAILABLE' },
  { id: 'table-4',  number: 4,  seats: 4,  status: 'AVAILABLE' },
  { id: 'table-5',  number: 5,  seats: 4,  status: 'AVAILABLE' },
  { id: 'table-6',  number: 6,  seats: 6,  status: 'AVAILABLE' },
  { id: 'table-7',  number: 7,  seats: 6,  status: 'AVAILABLE' },
  { id: 'table-8',  number: 8,  seats: 8,  status: 'AVAILABLE' },
  { id: 'table-9',  number: 9,  seats: 8,  status: 'AVAILABLE' },
  { id: 'table-10', number: 10, seats: 10, status: 'AVAILABLE' },
];

async function main() {
  console.log('🌱 Start seeding tables...');
  for (const table of initialTables) {
    await prisma.table.upsert({
      where: { id: table.id },
      update: {},
      create: table,
    });
  }
  console.log('✅ Tables seeded.');

  console.log('🌱 Start seeding users...');
  
  // Hash passwords
  const ownerPasswordHash = await bcrypt.hash('owner123', 10);
  const staffPasswordHash = await bcrypt.hash('staff123', 10);

  // Seed Owner
  const owner = await prisma.user.upsert({
    where: { username: 'owner' },
    update: {},
    create: {
      username: 'owner',
      password: ownerPasswordHash,
      name: 'สมชาย (เจ้าของร้าน)',
      role: 'OWNER',
    },
  });
  console.log(`Created user: ${owner.name} (Role: ${owner.role})`);

  // Seed Staff
  const staff = await prisma.user.upsert({
    where: { username: 'staff' },
    update: {},
    create: {
      username: 'staff',
      password: staffPasswordHash,
      name: 'สมศรี (พนักงานเสิร์ฟ)',
      role: 'STAFF',
    },
  });
  console.log(`Created user: ${staff.name} (Role: ${staff.role})`);

  console.log('✅ Seeding finished successfully!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

require('dotenv').config();
const prisma = require('../db/prisma');

async function main() {
  // Idempotent seed: safe to run repeatedly in a development database.
  let user = await prisma.user.findFirst({ where: { name: 'Community member' } });
  if (!user) user = await prisma.user.create({ data: { name: 'Community member' } });

  const examples = [
    { title: 'First post', body: 'The contract survives storage changes.' },
    { title: 'Second post', body: 'Migrations record database design.' },
  ];
  for (const post of examples) {
    const existing = await prisma.post.findFirst({ where: { title: post.title, authorId: user.id } });
    if (!existing) await prisma.post.create({ data: { ...post, authorId: user.id } });
  }
}

main()
  .catch(() => {
    console.error('Seed failed. Check DATABASE_URL and database availability.');
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());

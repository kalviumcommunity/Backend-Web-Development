const { PrismaClient } = require('@prisma/client');

// One Prisma client (and connection pool) per application process.
const prisma = new PrismaClient();

module.exports = prisma;

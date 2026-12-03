const prisma = require('../db/prisma');

function translateDatabaseError(error) {
  // Keep Prisma error codes and database details inside the repository boundary.
  if (error && error.code === 'P2002') {
    const conflict = new Error('A record with those details already exists');
    conflict.statusCode = 409;
    return conflict;
  }
  if (error && error.code === 'P2003') {
    const invalidRelation = new Error('A referenced record does not exist');
    invalidRelation.statusCode = 400;
    return invalidRelation;
  }
  if (error && error.code === 'P2025') {
    return null;
  }
  return error;
}

async function findAll() {
  return prisma.post.findMany({ orderBy: { id: 'asc' } });
}

async function findById(id) {
  return prisma.post.findUnique({ where: { id: Number(id) } });
}

async function create(fields) {
  if (!Number.isInteger(Number(fields.authorId))) {
    const invalidInput = new Error('A valid authorId is required');
    invalidInput.statusCode = 400;
    throw invalidInput;
  }
  try {
    return await prisma.post.create({
      data: {
        title: fields.title,
        body: fields.body || '',
        authorId: Number(fields.authorId),
      },
    });
  } catch (error) {
    throw translateDatabaseError(error);
  }
}

async function update(id, patch) {
  const existing = await findById(id);
  if (!existing) return null;

  const data = {};
  if (patch.title !== undefined) data.title = patch.title;
  if (patch.body !== undefined) data.body = patch.body;

  try {
    return await prisma.post.update({ where: { id: Number(id) }, data });
  } catch (error) {
    const translated = translateDatabaseError(error);
    if (translated === null) return null;
    throw translated;
  }
}

async function remove(id) {
  const existing = await findById(id);
  if (!existing) return false;
  try {
    await prisma.post.delete({ where: { id: Number(id) } });
    return true;
  } catch (error) {
    const translated = translateDatabaseError(error);
    if (translated === null) return false;
    throw translated;
  }
}

module.exports = { findAll, findById, create, update, remove };

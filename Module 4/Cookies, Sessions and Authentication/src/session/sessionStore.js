const crypto = require('crypto');

const sessions = new Map();

const SESSION_TTL_MS = Number(process.env.SESSION_TTL_MS || 3600000);

function create(userId) {
  const sessionId = crypto.randomBytes(32).toString('hex');

  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  sessions.set(sessionId, {
    userId,
    expiresAt,
  });

  return sessionId;
}

function get(sessionId) {
  if (!sessionId) return null;

  const session = sessions.get(sessionId);

  if (!session) return null;

  if (session.expiresAt <= new Date()) {
    sessions.delete(sessionId);
    return null;
  }

  return session;
}

function destroy(sessionId) {
  if (!sessionId) return false;

  return sessions.delete(sessionId);
}

module.exports = {
  create,
  get,
  destroy,
};
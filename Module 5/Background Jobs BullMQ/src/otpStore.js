'use strict';

const _store = new Map();
const verifiedUsers = new Set();

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function storeOTP(email, otp) {
  _store.set(email, {
    otp,
    expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
    attempts: 0,
  });
}

function verifyOTP(email, code) {
  const entry = _store.get(email);

  // 1. Not found
  if (!entry) {
    return { ok: false, reason: 'not_found' };
  }

  // 2. Expired
  if (Date.now() > entry.expiresAt) {
    return { ok: false, reason: 'expired' };
  }

  // 3. Too many attempts (>= 3)
  if (entry.attempts >= 3) {
    return { ok: false, reason: 'too_many_attempts' };
  }

  // 4. Wrong code -> increment attempts
  if (entry.otp !== String(code)) {
    entry.attempts += 1;
    return { ok: false, reason: 'wrong_code' };
  }

  // 5. Correct -> delete from store (single-use)
  _store.delete(email);
  return { ok: true };
}

async function markVerified(email) {
  verifiedUsers.add(email);
}

module.exports = {
  generateOTP,
  storeOTP,
  verifyOTP,
  markVerified,
  _store,
};

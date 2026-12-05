
'use strict';

const crypto = require('crypto');

// In-memory OTP store
const store = new Map();

// TODO 1: Generate a random 6-digit OTP
function generateOTP() {
  return String(crypto.randomInt(100000, 1000000));
}

// TODO 2: Store OTP with expiry and attempts
function storeOTP(email, otp) {
  store.set(email, {
    otp,
    expiresAt: Date.now() + 10 * 60 * 1000,
    attempts: 0
  });
}

// TODO 3: Verify OTP
function verifyOTP(email, code) {
  const entry = store.get(email);

  // 1. Not found
  if (!entry) {
    return { ok: false, reason: 'not_found' };
  }

  // 2. Expired
  if (Date.now() >= entry.expiresAt) {
    store.delete(email);
    return { ok: false, reason: 'expired' };
  }

  // 3. Too many attempts
  if (entry.attempts >= 3) {
    return { ok: false, reason: 'too_many_attempts' };
  }

  // 4. Wrong code
  if (entry.otp !== code) {
    entry.attempts++;
    return { ok: false, reason: 'wrong_code' };
  }

  // 5. Correct code - single use
  store.delete(email);
  return { ok: true };
}

// TODO 4: Mark email as verified
function markVerified(email) {
  console.log(`Email verified: ${email}`);
}

// Export everything, including the Map
module.exports = {
  generateOTP,
  storeOTP,
  verifyOTP,
  markVerified,
  _store: store
};

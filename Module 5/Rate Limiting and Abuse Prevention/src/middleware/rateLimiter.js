'use strict';
// middleware/rateLimiter.js

const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Maximum 5 attempts per IP
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});

// In a multi-instance deployment, a Redis-backed store such as
// rate-limit-redis can be used instead of the default memory store.
// Memory stores keep counts separately on each server, so users can
// bypass limits when requests are distributed across instances.
// Redis shares the counters across all instances.

module.exports = authLimiter;
'use strict';

const rateLimit = require('express-rate-limit');

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

/**
 * Scaling Note (In-Memory vs. Redis Store):
 * By default, express-rate-limit uses an in-memory store (MemoryStore) that keeps
 * request counters inside the local Node.js process. In a multi-instance deployment
 * behind a load balancer, each server instance maintains its own separate counter—meaning
 * an attacker spread across N instances can make N × max attempts before being blocked.
 *
 * Replacing the default store with a shared Redis-backed store (`rate-limit-redis`, e.g.,
 * `store: new RedisStore({ sendCommand: (...args) => redisClient.sendCommand(args) })`)
 * centralizes the counters in Redis so all instances enforce a single global limit atomically.
 */
const authLimiter = rateLimit({
  windowMs: WINDOW_MS,
  max: 5, // 5 failed attempts per 15 minutes per IP
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (req, res) => {
    const resetTime = req.rateLimit && req.rateLimit.resetTime;
    const retryAfterSeconds = resetTime
      ? Math.max(1, Math.ceil((new Date(resetTime).getTime() - Date.now()) / 1000))
      : Math.ceil(WINDOW_MS / 1000);

    res.set('Retry-After', String(retryAfterSeconds));
    return res.status(429).json({
      error: {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many authentication attempts. Please try again later.',
      },
    });
  },
});

module.exports = authLimiter;

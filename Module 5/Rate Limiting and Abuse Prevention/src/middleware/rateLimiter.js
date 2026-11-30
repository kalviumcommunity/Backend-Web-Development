'use strict';

const rateLimit = require('express-rate-limit');

/**
 * Rate limiter for authentication routes.
 *
 * Multi-instance deployment note (Redis-backed store):
 * By default, express-rate-limit uses an in-memory store, which keeps request
 * counters inside each Node.js process's RAM. When multiple instances of the
 * app run behind a load balancer, each instance maintains its own separate
 * counter. An attacker can exceed the intended limit because their requests
 * are spread across different instances (e.g., 5 attempts on instance A + 5 on
 * instance B = 10 attempts), and restarting an instance wipes its counters.
 *
 * To enforce a single global limit across all instances, replace the default
 * store with a shared Redis-backed store using `rate-limit-redis` and a Redis
 * client (e.g., `redis` or `ioredis`), passed via the `store` option:
 *
 *   const { RedisStore } = require('rate-limit-redis');
 *   const { createClient } = require('redis');
 *   const client = createClient({ url: process.env.REDIS_URL });
 *   // ...
 *   store: new RedisStore({ sendCommand: (...args) => client.sendCommand(args) })
 *
 * Every instance then reads and increments the same atomic counters in Redis,
 * keeping the rate limit accurate regardless of which instance handles a request.
 */
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 failed attempts per window per IP
  standardHeaders: true, // Send RateLimit-* headers (and Retry-After on 429)
  legacyHeaders: false, // Disable X-RateLimit-* headers
  skipSuccessfulRequests: true, // Only count failed attempts (4xx/5xx)
  message: {
    error: 'Too many authentication attempts. Please try again later.',
  },
});

module.exports = authRateLimiter;

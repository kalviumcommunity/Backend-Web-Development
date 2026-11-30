
'use strict';
// middleware/rateLimiter.js

const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,

  skipSuccessfulRequests: true,

  standardHeaders: true,
  legacyHeaders: false,

  handler: (req, res, next, options) => {
    res.set('Retry-After', '900');

    res.status(429).json({
      error: 'Too many requests, please try again later.'
    });
  }
});

// In a multi-instance deployment, rate-limit-redis can replace the
// default in-memory store with a shared Redis store.
// Each Node.js instance has its own memory counter, so requests
// distributed by a load balancer can exceed the intended limit.
// Redis shares the counter across all instances.

module.exports = authLimiter;

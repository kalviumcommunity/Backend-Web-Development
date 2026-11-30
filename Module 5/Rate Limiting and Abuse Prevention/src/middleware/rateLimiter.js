'use strict';
// middleware/rateLimiter.js

const rateLimit = require('express-rate-limit');

module.exports = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 attempts per window
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,

  message: {
    error: 'Too many authentication attempts. Please try again later.',
  },
});

// For multi-instance deployments, replace the default in-memory store with
// rate-limit-redis (Redis-backed shared store). In-memory counters are local
// to each server instance, so requests distributed by a load balancer could
// bypass the limit by hitting different instances.

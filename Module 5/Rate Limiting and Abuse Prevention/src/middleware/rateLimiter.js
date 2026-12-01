
'use strict';

// middleware/rateLimiter.js

const rateLimit = require('express-rate-limit');

const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes

    max: 5, // Maximum 5 attempts per IP

    standardHeaders: true,
    legacyHeaders: false,

    skipSuccessfulRequests: true,

    message: {
        success: false,
        message: 'Too many login attempts. Please try again after 15 minutes.'
    },

    statusCode: 429
});

// Multi-instance deployment:
// The default in-memory store maintains rate-limit counters separately
// inside each server instance. Behind a load balancer, requests may reach
// different instances, allowing users to bypass the limit.
//
// To solve this, use the rate-limit-redis package with a shared Redis
// instance. Configure RedisStore as the store option in rateLimit().
// All application instances then share the same IP-based counters,
// ensuring consistent rate limiting across the entire deployment.

module.exports = authRateLimiter;

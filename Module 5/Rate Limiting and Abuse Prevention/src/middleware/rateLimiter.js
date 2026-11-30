
'use strict';
// middleware/rateLimiter.js

const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  // Allow requests within a 15-minute window
  windowMs: 15 * 60 * 1000,

  // Maximum 5 attempts per IP address
  max: 5,

  // Include modern RateLimit headers
  standardHeaders: true,

  // Disable older X-RateLimit headers
  legacyHeaders: false,

  // Count only unsuccessful requests
  skipSuccessfulRequests: true,

  // Response after the limit is reached
  handler: (req, res) => {
    return res.status(429).json({
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many failed attempts. Please try again later.'
      }
    });
  }

});

/*
  Redis-backed store in a multi-instance deployment:

  The default in-memory store keeps request counts inside one server
  instance. If multiple instances run behind a load balancer, each
  instance maintains a separate counter. A client could therefore
  receive more than 5 attempts across the instances.

  Using rate-limit-redis with a shared Redis server allows all
  instances to read and update the same rate-limit counters.
  This provides consistent rate limiting across the deployment.
*/

module.exports = limiter;

'use strict';

const rateLimit = require('express-rate-limit');

module.exports = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,

  handler: (req, res) => {
    const resetTime = req.rateLimit.resetTime;

    const retryAfter = resetTime
      ? Math.max(1, Math.ceil((resetTime.getTime() - Date.now()) / 1000))
      : 900;

    res.set('Retry-After', String(retryAfter));

    res.status(429).json({
      error: 'Too many requests. Please try again later.'
    });
  }
});

// rate-limit-redis provides a shared Redis store for multiple instances.
// In-memory counters are independent for each Node.js instance.
// Behind a load balancer, requests distributed across N instances
// could allow a client approximately N times the intended limit.
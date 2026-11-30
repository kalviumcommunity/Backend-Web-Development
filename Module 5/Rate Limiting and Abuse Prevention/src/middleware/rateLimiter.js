'use strict';
const rateLimit = require('express-rate-limit');

const windowMs = 15 * 60 * 1000;

module.exports = rateLimit({
  windowMs,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (req, res) => {
    const resetTime = req.rateLimit && req.rateLimit.resetTime;
    const secondsUntilReset = resetTime
      ? Math.max(1, Math.ceil((resetTime.getTime() - Date.now()) / 1000))
      : Math.ceil(windowMs / 1000);

    res.setHeader('Retry-After', String(secondsUntilReset));
    res.status(429).json({ error: 'Too many requests, please try again later.' });
  },
});

// For multiple app instances behind a load balancer, configure rate-limit-redis
// as the express-rate-limit store so every instance shares counters in Redis.
// The default in-memory store keeps a separate counter per instance, allowing
// clients distributed across instances to exceed the intended limit.

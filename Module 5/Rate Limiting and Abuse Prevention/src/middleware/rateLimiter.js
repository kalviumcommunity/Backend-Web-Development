const rateLimit = require('express-rate-limit');

// Redis-backed store:
// In a multi-instance deployment, rate-limit-redis can
// replace the default in-memory store using a shared Redis
// connection. The in-memory store maintains separate
// counters for each Node.js instance. Behind a load balancer,
// requests can reach different instances, allowing a client
// to get N times the intended limit. Redis shares one counter
// across all instances.

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    max: 5,

    standardHeaders: true,

    legacyHeaders: false,

    skipSuccessfulRequests: true,

    handler: (req, res) => {
        const retryAfter = req.rateLimit.resetTime
            ? Math.max(
                1,
                Math.ceil((req.rateLimit.resetTime - Date.now()) / 1000)
              )
            : 900;

        res.setHeader('Retry-After', retryAfter);

        res.status(429).json({
            error: 'Too many requests, please try again later.'
        });
    }
});

module.exports = authLimiter;
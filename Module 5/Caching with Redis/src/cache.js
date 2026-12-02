
'use strict';

// Redis connection using ioredis
const Redis = require('ioredis');

// Create Redis instance
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
  lazyConnect: true
});

// Redis error listener
redis.on('error', (err) => {
  console.error('[redis] error:', err.message);
});

// Get data from Redis
async function cacheGet(key) {
  try {
    const value = await redis.get(key);

    if (value === null) {
      return null;
    }

    return JSON.parse(value);

  } catch (err) {
    console.error('[cache] GET error:', err.message);
    return null;
  }
}

// Set data in Redis with expiration
async function cacheSet(key, data, ttlSeconds) {
  try {
    await redis.set(
      key,
      JSON.stringify(data),
      'EX',
      ttlSeconds
    );

  } catch (err) {
    console.error('[cache] SET error:', err.message);
  }
}

// Delete data from Redis
async function cacheDel(key) {
  try {
    await redis.del(key);

  } catch (err) {
    console.error('[cache] DEL error:', err.message);
  }
}

// Export functions
module.exports = {
  cacheGet,
  cacheSet,
  cacheDel
};

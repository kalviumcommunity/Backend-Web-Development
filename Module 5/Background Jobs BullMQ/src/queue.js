
'use strict';

const { Queue } = require('bullmq');
const IORedis = require('ioredis');

// Redis connection
const connection = new IORedis({
  host: process.env.REDIS_HOST || 'localhost',
  port: Number(process.env.REDIS_PORT) || 6379,
  maxRetriesPerRequest: null
});

// Create email queue
const emailQueue = new Queue('email', {
  connection
});

module.exports = { emailQueue, connection };

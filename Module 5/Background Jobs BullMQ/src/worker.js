'use strict';

const { Worker } = require('bullmq');
const { connection } = require('./queue');
const transporter = require('./email');

const emailWorker = new Worker(
  'email',
  async (job) => {
    if (job.name === 'otp') {
      const { to, otp } = job.data;
      await transporter.sendMail({
        from: process.env.SMTP_FROM || '"App Auth" <no-reply@example.com>',
        to,
        subject: 'Your Verification Code',
        text: `Your verification OTP is: ${otp}`,
      });
    }
  },
  {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
    },
  }
);

emailWorker.on('completed', (job) => {
  console.log(`Job ${job.id} (${job.name}) completed`);
});

emailWorker.on('failed', (job, err) => {
  console.error(`Job ${job && job.id} (${job && job.name}) failed: ${err.message}`);
});

module.exports = emailWorker;

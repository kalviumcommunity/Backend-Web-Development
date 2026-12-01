'use strict';

const { Worker } = require('bullmq');
const { connection } = require('./queue');
const { transporter } = require('./email');

const worker = new Worker(
  'email',
  async (job) => {
    if (job.name !== 'otp') {
      throw new Error(`Unsupported job type: ${job.name}`);
    }

    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: job.data.to,
      subject: 'Your verification OTP',
      text: `Your verification OTP is ${job.data.otp}`,
    });
  },
  {
    connection,
  }
);

worker.on('completed', (job) => {
  console.log(`completed: ${job.id}`);
});

worker.on('failed', (job, err) => {
  console.log(`failed: ${job ? job.id : 'unknown'} - ${err.message}`);
});

module.exports = { worker };

'use strict';

const crypto = require('crypto');
const { handleEvent } = require('./eventHandlers');

const _processedIds = new Set();

async function handleWebhook(req, res) {
  const secret = process.env.WEBHOOK_SECRET;
  const sigHeader = req.headers['x-webhook-signature'];

  // 1. Verify HMAC-SHA256 signature over raw Buffer body
  if (!secret || !sigHeader || typeof sigHeader !== 'string' || !sigHeader.startsWith('sha256=')) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  if (!Buffer.isBuffer(req.body)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  const receivedHex = sigHeader.slice('sha256='.length);
  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(req.body)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const receivedBuf = Buffer.from(receivedHex, 'hex');

  if (
    expectedBuf.length !== receivedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, receivedBuf)
  ) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  // 2. Parse body after signature verification
  let event;
  try {
    event = JSON.parse(req.body.toString('utf8'));
  } catch (_err) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  // 3. Idempotency check
  if (_processedIds.has(event.id)) {
    return res.status(200).json({ status: 'already_processed' });
  }

  // 4. Mark event id as processed before acknowledging
  _processedIds.add(event.id);

  // 5. Return 200 immediately, then process asynchronously
  res.status(200).json({ status: 'received' });

  setImmediate(() => {
    handleEvent(event);
  });
}

module.exports = { handleWebhook, _processedIds };

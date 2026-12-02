'use strict';

const router = require('express').Router();
const { charges, idempotency, nextChargeId } = require('../store');

router.post('/', (req, res) => {
  const key = req.headers['idempotency-key'];

  // 1. MISSING key -> reject with 400
  if (!key || typeof key !== 'string' || !key.trim()) {
    return res.status(400).json({
      error: {
        code: 'IDEMPOTENCY_KEY_REQUIRED',
        message: 'Idempotency-Key header is required',
      },
    });
  }

  // 2. REPEAT key -> return the cached response without charging again
  if (idempotency.has(key)) {
    const cached = idempotency.get(key);
    return res.status(cached.status).json(cached.body);
  }

  // 3. NEW key -> create one charge, cache { status, body }, and return it
  const amount = req.body && req.body.amount;
  const charge = { id: nextChargeId(), amount, status: 'charged' };
  charges.push(charge);

  const body = {
    id: charge.id,
    amount: charge.amount,
    status: charge.status,
  };

  idempotency.set(key, { status: 201, body });

  return res.status(201).json(body);
});

module.exports = router;

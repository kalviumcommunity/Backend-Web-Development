
const crypto = require('crypto');

function requestId(req, res, next) {
  const id = crypto.randomUUID();

  // Attach UUID to request
  req.id = id;

  // Send UUID in response header
  res.setHeader('X-Request-Id', id);

  next();
}

module.exports = requestId;

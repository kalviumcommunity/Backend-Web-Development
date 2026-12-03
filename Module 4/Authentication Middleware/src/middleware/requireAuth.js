
const jwt = require('jsonwebtoken');

const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Reject missing Authorization header
  if (!authHeader) {
    return res.status(401).json({
      error: {
        code: 'AUTH_REQUIRED',
        message: 'Authentication required'
      }
    });
  }

  // Strictly validate Bearer token format
  const match = authHeader.match(/^Bearer ([^\s]+)$/);

  if (!match) {
    return res.status(401).json({
      error: {
        code: 'AUTH_REQUIRED',
        message: 'Authentication required'
      }
    });
  }

  const token = match[1];

  try {
    // Verify JWT using the configured secret and HS256
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ['HS256'] }
    );

    // Attach decoded payload to request
    req.user = decoded;

    return next();

  } catch (error) {
    return res.status(401).json({
      error: {
        code: 'AUTH_REQUIRED',
        message: 'Authentication required'
      }
    });
  }
};

module.exports = requireAuth;

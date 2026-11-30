
const express = require('express');
const bcrypt = require('bcrypt');

const userRepository = require('../repositories/userRepository');
const sessionStore = require('../session/sessionStore');
const requireSession = require('../middleware/requireSession');

const { COOKIE_NAME, COOKIE_OPTIONS } = require('../config/cookieConfig');

const router = express.Router();

const invalidCredentials = {
  error: {
    code: 'INVALID_CREDENTIALS',
    message: 'Invalid email or password',
  },
};

const unauthenticated = {
  error: {
    code: 'UNAUTHENTICATED',
    message: 'Authentication required',
  },
};

// POST /auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        error: {
          code: 'INVALID_INPUT',
          message: 'Email and password are required',
        },
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await userRepository.findByEmail(normalizedEmail);

    if (!user) {
      return res.status(401).json(invalidCredentials);
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!passwordMatches) {
      return res.status(401).json(invalidCredentials);
    }

    const sessionId = sessionStore.create(user.id);

    res.cookie(COOKIE_NAME, sessionId, COOKIE_OPTIONS);

    return res.status(200).json({
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /auth/me
router.get('/me', requireSession, (req, res) => {
  return res.status(200).json({
    data: {
      user: req.user,
    },
  });
});

// POST /auth/logout
router.post('/logout', (req, res, next) => {
  try {
    const sessionId = req.signedCookies?.[COOKIE_NAME];

    if (sessionId) {
      sessionStore.destroy(sessionId);
    }

    res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);

    return res.status(204).end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;

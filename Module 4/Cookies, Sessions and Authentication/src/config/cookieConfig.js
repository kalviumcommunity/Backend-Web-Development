const COOKIE_NAME = 'sid';

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure:
    process.env.NODE_ENV === 'production' ||
    process.env.COOKIE_SECURE === 'true',
  signed: true,
  path: '/',
  maxAge: Number(process.env.SESSION_TTL_MS || 3600000),
};

module.exports = {
  COOKIE_NAME,
  COOKIE_OPTIONS,
};
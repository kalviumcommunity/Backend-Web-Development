'use strict';

const passport = require('passport');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const { users, nextId } = require('../data');

async function verifyCallback(accessToken, refreshToken, profile, done) {
  try {
    const googleId = profile.id;
    const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;
    const name = profile.displayName;
    const isEmailVerified = profile._json && profile._json.email_verified === true;

    // 1. RETURNING OAuth user
    let user = users.find((u) => u.googleId === googleId);
    if (user) {
      return done(null, user);
    }

    // 2. EXISTING local account (first-time Google login)
    if (email) {
      user = users.find((u) => u.email === email);
      if (user) {
        if (!isEmailVerified) {
          return done(null, false);
        }
        user.googleId = googleId;
        return done(null, user);
      }
    }

    // 3. BRAND-NEW user
    const newUser = {
      id: nextId(),
      googleId,
      email,
      name,
      role: 'member',
    };
    users.push(newUser);
    return done(null, newUser);
  } catch (err) {
    return done(err);
  }
}

passport.use(
  new GoogleStrategy(
    {
      clientID:     process.env.GOOGLE_CLIENT_ID     || 'test-client-id',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'test-client-secret',
      callbackURL:  '/auth/google/callback',
    },
    verifyCallback,
  ),
);

module.exports = { passport, verifyCallback };
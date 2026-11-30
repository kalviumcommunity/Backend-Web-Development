# Cookies, Sessions and Authentication

A session-based authentication API built with Express, Prisma, SQLite and bcrypt.

## Requirements

- Node.js
- npm

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your environment file:

   ```bash
   cp .env.example .env
   ```

3. Generate a random cookie secret:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. Set the generated value as `COOKIE_SECRET` in `.env`.

5. Initialize the database and seed the demo user:

   ```bash
   npm run setup
   ```

6. Start the development server:

   ```bash
   npm run dev
   ```

The API runs at `http://localhost:3000`.

## Environment variables

| Variable | Description |
|---|---|
| DATABASE_URL | SQLite database connection |
| COOKIE_SECRET | Secret used to sign cookies |
| COOKIE_SECURE | Set to false for local HTTP |
| SESSION_TTL_MS | Session lifetime in milliseconds |
| PORT | API server port |

## Demo account

- Email: `sam@example.com`
- Password: `SessionDemo!48`

## Authentication endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | Authenticate and create a session |
| GET | `/auth/me` | Retrieve authenticated user identity |
| POST | `/auth/logout` | Destroy the session and clear the cookie |

## Security implementation

- Password verification using asynchronous `bcrypt.compare`.
- Cryptographically random, opaque session IDs.
- Server-side session storage containing user ID and expiration.
- Signed `sid` cookies.
- HttpOnly and SameSite=Lax cookie attributes.
- Secure cookies enabled for production.
- Generic authentication failure responses.
- Safe user fields returned without password hashes.

## Session storage

The supplied in-memory session store is intended for learning and local execution only.

Production deployments should use a shared, persistent, expiring session store such as Redis, especially when running multiple application instances.

## Production configuration

Set:

```env
NODE_ENV=production
COOKIE_SECURE=true
```

Production must use HTTPS.

## Verification

Use Postman or curl with a cookie jar to verify:

1. Login and receive the signed `sid` cookie.
2. Access `/auth/me` using the cookie.
3. Verify missing or invalid cookies return 401.
4. Logout and verify the session is invalidated.

Never commit `.env` or real secrets to version control.

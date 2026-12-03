# Database Integration — PostgreSQL + Prisma

This implementation replaces the starter's in-memory post repository with PostgreSQL while retaining its asynchronous repository contract and existing HTTP routes/response shapes.

## Setup

1. Install Node.js and PostgreSQL.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set a valid local `DATABASE_URL`.
4. Create the database named in the URL (for the example, `community_dev`).
5. Run `npx prisma format` and `npx prisma validate`.
6. Run `npx prisma generate`.
7. Apply the committed migration with `npx prisma migrate dev` (or `npm run db:deploy` in a deployment environment).
8. Optionally seed the two sample posts with `npm run db:seed`.
9. Start the API with `npm start`.

Never commit `.env`, passwords, or hosted database credentials. `.env.example` contains only a placeholder.

## API

- `GET /posts`
- `GET /posts/:id`
- `POST /posts` — JSON body: `{ "title": "...", "body": "...", "authorId": 1 }`
- `PATCH /posts/:id`
- `DELETE /posts/:id`

The repository preserves `findAll`, `findById`, `create`, `update`, and `remove` semantics. Prisma calls and Prisma error codes remain inside the repository. Services and controllers do not import Prisma.

## Schema choices

Foreign-key deletion is explicit and cascades dependent records. Votes are unique per `(userId, postId)`, follows use a composite primary key, tag names are unique, and post/tag membership uses a composite primary key. Indexes cover author, post chronology, comments, votes, follows, and tag lookup paths.

## Safe reset

For a disposable local development database only, use `npx prisma migrate reset` after confirming that you are not pointing at shared or production data. This drops data. Prefer migrations plus the idempotent seed script for repeatable setup.

## Scope note

The supplied starter contains only a post repository and post API. The schema and migration define all six requested domain areas (users, posts, comments, votes, follows, tags); no comment/vote/follow/tag API repositories were invented because the starter provides no corresponding application contracts or routes.

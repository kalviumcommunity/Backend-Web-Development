
const express = require('express');

// Import routers
const postsRouter = require('./routes/posts');
const usersRouter = require('./routes/users');

// Import global middleware
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const timing = require('./middleware/timing');

const app = express();

// Global middleware pipeline
// Order is important!
app.use(requestId);
app.use(logger);
app.use(timing);

// Parse JSON request bodies
app.use(express.json());

// Mount routers
app.use('/posts', postsRouter);
app.use('/users', usersRouter);

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});

module.exports = app;

const express = require('express');

const postsRouter = require('./routes/posts');
const usersRouter = require('./routes/users');

const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const timing = require('./middleware/timing');

const app = express();

// Global middleware
app.use(requestId);
app.use(logger);
app.use(timing);

// Parse JSON body
app.use(express.json());

// Routers
app.use('/posts', postsRouter);
app.use('/users', usersRouter);

const PORT = 3000;

const server = app.listen(PORT, '127.0.0.1', () => {
  console.log(`API listening on http://localhost:${PORT}`);
});

module.exports = { app, server };

const express = require('express');
const router = express.Router();

// Import audit middleware
const auditWrite = require('../middleware/auditWrite');

const posts = [{ id: 1, title: 'Hello World' }];

// GET posts - public read, no audit middleware
router.get('/', (req, res) => {
  res.json({ data: posts });
});

// POST posts - audit middleware runs only here
router.post('/', auditWrite, (req, res) => {
  const post = {
    id: posts.length + 1,
    title: req.body.title || 'Untitled'
  };

  posts.push(post);

  res.status(201).json({ data: post });
});

module.exports = router;

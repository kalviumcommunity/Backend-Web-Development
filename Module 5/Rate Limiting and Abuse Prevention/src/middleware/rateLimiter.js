/**
Update & Delete APIs over an in-memory store.
 *
Create & Read are ALREADY implemented below. Your job is to complete the
three write handlers that finish CRUD:
 *
  PUT    /posts/:id  -> updatePost   (full replace)
  PATCH  /posts/:id  -> patchPost    (partial update)
  DELETE /posts/:id  -> deletePost   (remove)
 *
Every write starts with the SAME guard you used for GET /🪪
  parse the id -> find (or findIndex) -> if missing, return a 404.
DO NOT MOVE THE STORE OUT OF THIS FILE.
 */




// ── THE STORE ── (in-memory; resets every run). DO NOT MODIFY these two lines.
let posts = [];
let nextId = 1;




// ── ALREADY IMPLEMENTED (Create & Read) — do not change ──
function createPost(req, res) {
  const { title, content } = req.body;
  const post = { id: nextId++, title, content };
  posts.push(post);
  res.status(201).json(post);
}




function getAllPosts(req, res) {
  res.json(posts);
}




function getPostById(req, res) {
  const id = parseInt(req.params.id, 10);
  const post = posts.find((p) => p.id === id);
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }
  res.json(post);
}




// ── YOUR WORK (Update & Delete) ──




/**
Route handler: fully replace a post.   (PUT /posts/:id)
@param {object} req - req.params.id (STRING), req.body = { title, content }
@param {object} res
 */
function updatePost(req, res) {
  const id = parseInt(req.params.id, 10);
  const post = posts.find((p) => p.id === id);
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }


  post.title = req.body.title;
  post.content = req.body.content;


  res.json(post);
}




/**
Route handler: partially update a post.   (PATCH /posts/:id)
@param {object} req - req.params.id (STRING), req.body = some fields
@param {object} res
 */
function patchPost(req, res) {
  const id = parseInt(req.params.id, 10);
  const post = posts.find((p) => p.id === id);
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }


  Object.assign(post, req.body);


  res.json(post);
}




/**
Route handler: remove a post.   (DELETE /posts/:id)
@param {object} req - req.params.id (STRING)
@param {object} res
 */
function deletePost(req, res) {
  const id = parseInt(req.params.id, 10);
  const index = posts.findIndex((p) => p.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Post not found' });
  }


  posts.splice(index, 1);
  res.status(204).end();
}




// Resets/seeds the store between tests. DO NOT MODIFY.
function __resetStore() {
  posts = [
    { id: 1, title: 'First post', content: 'Original content one' },
    { id: 2, title: 'Second post', content: 'Original content two' },
  ];
  nextId = 3;
}




// Exported for testing. DO NOT MODIFY.
module.exports = {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  patchPost,
  deletePost,
  __resetStore,
};


// middleware/rateLimiter.js
const rateLimit = require('express-rate-limit');


const rateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes


    max: 5, // Maximum 5 requests per IP address


    message: {
        success: false,
        message: 'Too many login attempts. Please try again after 15 minutes.'
    },


    standardHeaders: true,
    legacyHeaders: false,


    skipSuccessfulRequests: true,


    // In-memory storage works only within a single Node.js instance.
    // In a multi-instance deployment, use rate-limit-redis with a shared
    // Redis server as the store. All application instances then share the
    // same rate-limit counters. Without Redis, each instance maintains
    // separate counters, allowing users to bypass the limit by having
    // requests distributed across different instances by a load balancer.
});


module.exports = rateLimiter;
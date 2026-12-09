const store = require('../data/postStore');

function listPosts(query = {}) {
    // intentionally poor design: no pagination, no metadata, no contract standardisation
    // Fixed: added pagination, metadata and limit cap.

    const requestedPage = Number(query.page);
    const requestedLimit = Number(query.limit);

    const page =
        Number.isSafeInteger(requestedPage) &&
        requestedPage > 0
            ? requestedPage
            : 1;

    const limit =
        Number.isSafeInteger(requestedLimit) &&
        requestedLimit > 0
            ? Math.min(requestedLimit, 100)
            : 2;

    const posts = store.getAllPosts();

    const total = posts.length;
    const pages = Math.ceil(total / limit);

    const offset = (page - 1) * limit;

    const rows = posts.slice(offset, offset + limit);

    return {
        rows,
        meta: {
            page,
            limit,
            total,
            pages
        }
    };
}

function getPost(id) {
    return store.getPostById(id);
}

function createPost(body = {}) {
    return store.createPost({
        title: body.title,
        author: body.author
    });
}

function likePost(id) {
    const post = store.incrementLikes(id);

    if (!post) {
        const err = new Error('Post not found');

        err.statusCode = 404;
        err.code = 'NOT_FOUND';

        throw err;
    }

    return post;
}

function explode() {
    const err = new Error(
        'SQLITE_CONSTRAINT in posts table'
    );

    err.statusCode = 500;

    throw err;
}

module.exports = {
    listPosts,
    getPost,
    createPost,
    likePost,
    explode
};
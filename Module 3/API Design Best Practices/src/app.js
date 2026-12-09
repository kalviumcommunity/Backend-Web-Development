const express = require('express');
const postRoutes = require('./routes/postRoutes');
const { resetData } = require('./data/postStore');
const controller = require('./controllers/postController');
const http = require('./utils/http');

function createApp() {
    const app = express();

    app.use(express.json());

    app.use('/', postRoutes);
    app.get('/explode', controller.explode);

    // TODO:
    // - make public contract resource-oriented
    // - standardise success envelope
    // - standardise error envelope
    // - add pagination metadata on list route
    // - cap limit server-side (default limit = 2 for exercise)
    // - stop exposing old verb routes as public contract
    // - expose safe internal failure route for testing/demo

    // Handle unknown routes
    app.use((req, res) => {
        return http.sendError(res, 404, {
            code: 'NOT_FOUND',
            message: 'Route not found'
        });
    });

    // Centralized error handler
    app.use((err, req, res, next) => {
        if (res.headersSent) {
            return next(err);
        }

        if (err.statusCode === 404) {
            return http.sendError(res, 404, {
                code: 'NOT_FOUND',
                message: 'Post not found'
            });
        }

        if (err.type === 'entity.parse.failed') {
            return http.sendError(res, 400, {
                code: 'BAD_REQUEST',
                message: 'Invalid JSON'
            });
        }

        console.error(err.stack);

        return http.sendError(res, 500, {
            code: 'INTERNAL_ERROR',
            message: 'Something went wrong'
        });
    });

    return app;
}

if (require.main === module) {
    const app = createApp();
    const port = 3000;

    app.listen(port, () => {
        console.log(`Starter API listening on port ${port}`);
    });
}

module.exports = {
    createApp,
    resetData
};
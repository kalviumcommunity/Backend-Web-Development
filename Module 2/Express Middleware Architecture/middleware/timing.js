function timing(req, res, next) {
  const startTime = Date.now();
  const requestPath = req.path;

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const shortId = req.id ? `[${req.id.substring(0, 8)}] ` : '';

    console.log(
      `${shortId}${req.method} ${requestPath} took ${duration}ms`
    );
  });

  next();
}

module.exports = timing;
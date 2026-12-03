function logger(req, res, next) {
  const requestPath = req.path;

  res.on('finish', () => {
    const shortId = req.id ? `[${req.id.substring(0, 8)}] ` : '';

    console.log(
      `${shortId}${req.method} ${requestPath} ${res.statusCode}`
    );
  });

  next();
}

module.exports = logger;
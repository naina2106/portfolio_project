function errorHandler(err, _req, res, _next) {
  if (err && err.name === 'ZodError') {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.errors.map((e) => ({ path: e.path.join('.'), message: e.message })),
    });
  }

  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Uploaded file exceeds the maximum allowed size.' });
  }

  if (err && err.message && err.message.includes('Only image files')) {
    return res.status(400).json({ error: err.message });
  }

  console.error('API Error:', err);
  const status = err.statusCode || 500;
  return res.status(status).json({
    error: status === 500 ? 'Internal server error.' : err.message,
  });
}

function notFound(_req, res) {
  res.status(404).json({ error: 'Endpoint not found.' });
}

module.exports = { errorHandler, notFound };

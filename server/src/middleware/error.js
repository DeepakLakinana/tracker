export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || err.status || 500;
  if (status >= 500) {
    console.error('[api-error]', err);
  }
  const message =
    status >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error.'
      : err.message || 'Unexpected error.';
  res.status(status).json({ error: message });
}

export function notFound(req, res) { res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` }); }
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.status || (err.name === 'ValidationError' ? 400 : err.code === 11000 ? 409 : 500);
  const message = err.code === 11000 ? 'An account with this email already exists' : err.message || 'Server error';
  if (status >= 500) console.error(err);
  res.status(status).json({ message, ...(err.errors ? { errors: Object.values(err.errors).map(x => x.message) } : {}) });
}

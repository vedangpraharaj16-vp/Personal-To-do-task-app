export function notFound(req, res) { res.status(404).json({ message: 'The requested resource was not found.' }); }
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.name === 'ValidationError') return res.status(400).json({ message: 'Please check the submitted information.' });
  if (err.name === 'CastError') return res.status(404).json({ message: 'The requested resource was not found.' });
  if (err.code === 11000) return res.status(409).json({ message: 'An account with that email already exists.' });
  if (process.env.NODE_ENV !== 'production') console.error(err);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
}

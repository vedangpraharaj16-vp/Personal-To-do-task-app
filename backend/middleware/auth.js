import jwt from 'jsonwebtoken';
export function requireAuth(req, res, next) {
  const token = req.cookies?.task_session;
  if (!token) return res.status(401).json({ message: 'Please sign in to continue.' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub };
    next();
  } catch { return res.status(401).json({ message: 'Your session has expired. Please sign in again.' }); }
}
export function requireCsrf(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (origin && origin !== process.env.CLIENT_ORIGIN) return res.status(403).json({ message: 'Request origin is not allowed.' });
  if (req.get('x-requested-with') !== 'XMLHttpRequest') return res.status(403).json({ message: 'Missing request verification header.' });
  next();
}

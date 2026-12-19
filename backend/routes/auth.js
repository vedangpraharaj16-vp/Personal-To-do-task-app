import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();
const cookieOptions = () => ({ httpOnly: true, secure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production', sameSite: process.env.COOKIE_SAME_SITE || 'lax', path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 });
const safeUser = user => ({ id: user._id, name: user.name, email: user.email });
function issue(res, user) {
  const token = jwt.sign({}, process.env.JWT_SECRET, { subject: user._id.toString(), expiresIn: '7d' });
  res.cookie('task_session', token, cookieOptions());
  return safeUser(user);
}
const reportValidation = (req, res, next) => { const errors = validationResult(req); if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg }); next(); };
router.post('/register', [
  body('name').isString().withMessage('Enter your name.').bail().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
  body('email').isString().withMessage('Enter your email address.').bail().trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
  body('password').isString().withMessage('Enter a password.').bail()
    .isLength({ min: 8, max: 128 }).withMessage('Password must be between 8 and 128 characters.')
    .matches(/[a-z]/).withMessage('Password must include a lowercase letter.')
    .matches(/[A-Z]/).withMessage('Password must include an uppercase letter.')
    .matches(/[0-9]/).withMessage('Password must include a number.'),
  body('confirmPassword').isString().withMessage('Confirm your password.').bail()
    .custom((value, { req }) => value === req.body.password).withMessage('Passwords do not match.')
], reportValidation, async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.exists({ email })) return res.status(409).json({ message: 'An account with that email already exists.' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
  res.status(201).json({ user: issue(res, user) });
});
router.post('/login', [body('email').isString().withMessage('Enter a valid email address.').bail().trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(), body('password').isString().withMessage('Enter your password.').bail().isLength({ min: 1, max: 128 }).withMessage('Enter your password.')], reportValidation, async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) return res.status(401).json({ message: 'Email or password is incorrect.' });
  res.json({ user: issue(res, user) });
});
router.post('/logout', (req, res) => { res.clearCookie('task_session', { ...cookieOptions(), maxAge: undefined }); res.json({ message: 'Signed out.' }); });
router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ message: 'Please sign in to continue.' });
  res.json({ user: safeUser(user) });
});
export default router;

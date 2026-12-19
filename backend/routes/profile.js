import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
const router = Router();
const check = (req, res, next) => { const errors = validationResult(req); if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg }); next(); };
router.get('/', async (req, res) => { const user = await User.findById(req.user.id); if (!user) return res.status(404).json({ message: 'Account not found.' }); res.json({ user: { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt } }); });
router.put('/', body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'), check, async (req, res) => { const user = await User.findByIdAndUpdate(req.user.id, { name: req.body.name }, { returnDocument: 'after', runValidators: true }); res.json({ user: { id: user._id, name: user.name, email: user.email } }); });
router.patch('/change-password', [body('currentPassword').isString().isLength({ min: 1 }), body('newPassword').isString().isLength({ min: 8, max: 128 }).matches(/[a-z]/).matches(/[A-Z]/).matches(/[0-9]/).withMessage('New password must be at least 8 characters and include upper, lower, and numeric characters.')], check, async (req, res) => {
  const user = await User.findById(req.user.id).select('+password');
  if (!user || !(await bcrypt.compare(req.body.currentPassword, user.password))) return res.status(400).json({ message: 'Current password is incorrect.' });
  user.password = await bcrypt.hash(req.body.newPassword, 12); await user.save(); res.json({ message: 'Password updated successfully.' });
});
export default router;

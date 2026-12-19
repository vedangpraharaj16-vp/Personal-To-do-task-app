import { Router } from 'express';
import mongoose from 'mongoose';
import { body, param, validationResult } from 'express-validator';
import Task from '../models/Task.js';
const router = Router();
const check = (req, res, next) => { const errors = validationResult(req); if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg }); next(); };
const fields = ['title', 'description', 'priority', 'dueDate'];
const validators = [body('title').trim().isLength({ min: 1, max: 160 }).withMessage('Title is required and must be under 160 characters.'), body('description').optional().isString().isLength({ max: 2000 }).trim(), body('priority').optional().isIn(['Low', 'Medium', 'High']), body('dueDate').optional({ nullable: true, checkFalsy: true }).isISO8601().withMessage('Enter a valid due date.')];
const scoped = (id, userId) => ({ _id: id, userId });
router.use((req, res, next) => { req.user.id = new mongoose.Types.ObjectId(req.user.id); next(); });
router.get('/', async (req, res) => {
  const now = new Date(), week = new Date(now); week.setDate(week.getDate() + 7);
  const { q = '', priority, status = 'all', view = 'all', sort = 'newest' } = req.query;
  if (priority && !['Low', 'Medium', 'High'].includes(priority)) return res.status(400).json({ message: 'Choose a valid priority filter.' });
  if (!['all', 'completed', 'pending'].includes(status)) return res.status(400).json({ message: 'Choose a valid completion filter.' });
  if (!['all', 'my-day', 'overdue', 'upcoming', 'completed', 'pending'].includes(view)) return res.status(400).json({ message: 'Choose a valid task view.' });
  if (!['newest', 'oldest', 'due', 'priority'].includes(sort)) return res.status(400).json({ message: 'Choose a valid sort order.' });
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1), limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const filter = { userId: req.user.id };
  if (q) filter.title = { $regex: String(q).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (priority) filter.priority = priority;
  if (status === 'completed') filter.completed = true; else if (status === 'pending') filter.completed = false;
  if (view === 'my-day') {
    const start = new Date(req.query.dayStart), end = new Date(req.query.dayEnd);
    if (!req.query.dayStart || !req.query.dayEnd || !Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start || end - start > 26 * 60 * 60 * 1000) return res.status(400).json({ message: 'A valid local day range is required.' });
    filter.dueDate = { $gte: start, $lt: end };
  }
  if (view === 'overdue') { filter.completed = false; filter.dueDate = { $lt: now, $ne: null }; }
  if (view === 'upcoming') { filter.completed = false; filter.dueDate = { $gte: now, $lte: week }; }
  if (view === 'completed') filter.completed = true;
  if (view === 'pending') filter.completed = false;
  const sorts = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, due: { dueDate: 1, createdAt: -1 }, priority: { priority: -1, createdAt: -1 } };
  const taskQuery = sort === 'priority'
    ? Task.aggregate([{ $match: filter }, { $addFields: { priorityRank: { $switch: { branches: [{ case: { $eq: ['$priority', 'High'] }, then: 3 }, { case: { $eq: ['$priority', 'Medium'] }, then: 2 }, { case: { $eq: ['$priority', 'Low'] }, then: 1 }], default: 0 } } } }, { $sort: { priorityRank: -1, createdAt: -1 } }, { $skip: (page - 1) * limit }, { $limit: limit }])
    : Task.find(filter).sort(sorts[sort]).skip((page - 1) * limit).limit(limit);
  const [tasks, total, all, pending, completed, overdue, upcoming] = await Promise.all([
    taskQuery,
    Task.countDocuments(filter),
    Task.countDocuments({ userId: req.user.id }), Task.countDocuments({ userId: req.user.id, completed: false }),
    Task.countDocuments({ userId: req.user.id, completed: true }),
    Task.countDocuments({ userId: req.user.id, completed: false, dueDate: { $lt: now, $ne: null } }),
    Task.countDocuments({ userId: req.user.id, completed: false, dueDate: { $gte: now, $lte: week } })
  ]);
  res.json({ tasks, total, page, pages: Math.max(1, Math.ceil(total / limit)), stats: { all, pending, completed, overdue, upcoming } });
});
router.post('/', [...validators, check], async (req, res) => {
  const task = await Task.create({ userId: req.user.id, title: req.body.title, description: req.body.description || '', priority: req.body.priority || 'Medium', dueDate: req.body.dueDate || null });
  res.status(201).json({ task });
});
router.param('id', (req, res, next, id) => { if (!mongoose.isValidObjectId(id)) return res.status(404).json({ message: 'Task not found.' }); next(); });
router.get('/:id', async (req, res) => { const task = await Task.findOne(scoped(req.params.id, req.user.id)); if (!task) return res.status(404).json({ message: 'Task not found.' }); res.json({ task }); });
router.put('/:id', [...validators, check], async (req, res) => {
  const update = Object.fromEntries(fields.filter(key => Object.hasOwn(req.body, key)).map(key => [key, key === 'dueDate' ? (req.body[key] || null) : req.body[key]]));
  const task = await Task.findOneAndUpdate(scoped(req.params.id, req.user.id), update, { returnDocument: 'after', runValidators: true });
  if (!task) return res.status(404).json({ message: 'Task not found.' }); res.json({ task });
});
router.delete('/:id', async (req, res) => { const task = await Task.findOneAndDelete(scoped(req.params.id, req.user.id)); if (!task) return res.status(404).json({ message: 'Task not found.' }); res.json({ message: 'Task deleted.' }); });
for (const [path, completed] of [['complete', true], ['reopen', false]]) router.patch(`/:id/${path}`, async (req, res) => { const task = await Task.findOneAndUpdate(scoped(req.params.id, req.user.id), { completed }, { returnDocument: 'after' }); if (!task) return res.status(404).json({ message: 'Task not found.' }); res.json({ task }); });
export default router;

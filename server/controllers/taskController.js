import mongoose from 'mongoose';
import { validationResult } from 'express-validator';
import Task from '../models/Task.js';

const fields = ['title', 'description', 'category', 'priority', 'status', 'dueDate'];
function valid(req) { const r = validationResult(req); if (!r.isEmpty()) { const e = new Error(r.array()[0].msg); e.status = 400; throw e; } }
function id(req, res) { if (!mongoose.isValidObjectId(req.params.id)) { res.status(400).json({ message: 'Invalid task ID' }); return false; } return true; }
export async function list(req, res) {
  const q = { userId: req.user._id };
  if (req.query.status) q.status = req.query.status;
  if (req.query.priority) q.priority = req.query.priority;
  if (req.query.category) q.category = req.query.category;
  if (req.query.search) q.title = { $regex: req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const sort = req.query.sort === 'createdAt' ? { createdAt: -1 } : { dueDate: 1, createdAt: -1 };
  res.json({ tasks: await Task.find(q).sort(sort) });
}
export async function get(req, res) { if (!id(req, res)) return; const task = await Task.findOne({ _id: req.params.id, userId: req.user._id }); if (!task) return res.status(404).json({ message: 'Task not found' }); res.json({ task }); }
export async function create(req, res, next) {
  try { valid(req); const task = await Task.create({ ...req.body, userId: req.user._id }); res.status(201).json({ task }); } catch (e) { next(e); }
}
export async function update(req, res, next) {
  try { valid(req); if (!id(req, res)) return; const data = Object.fromEntries(fields.filter(k => req.body[k] !== undefined).map(k => [k, req.body[k]]));
    const task = await Task.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, data, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ message: 'Task not found' }); res.json({ task });
  } catch (e) { next(e); }
}
export async function remove(req, res) { if (!id(req, res)) return; const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user._id }); if (!task) return res.status(404).json({ message: 'Task not found' }); res.json({ message: 'Task deleted' }); }
export async function stats(req, res) {
  const tasks = await Task.find({ userId: req.user._id }).select('status dueDate createdAt updatedAt title category priority').lean();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const counts = { total: tasks.length, completed: 0, pending: 0, inProgress: 0, overdue: 0 };
  tasks.forEach(t => { if (t.status === 'Completed') counts.completed++; if (t.status === 'Todo') counts.pending++; if (t.status === 'In Progress') counts.inProgress++; if (t.status !== 'Completed' && t.dueDate && new Date(t.dueDate) < today) counts.overdue++; });
  const activity = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(today); day.setDate(today.getDate() - (6 - index));
    const next = new Date(day); next.setDate(day.getDate() + 1);
    const created = tasks.filter(t => new Date(t.createdAt) >= day && new Date(t.createdAt) < next).length;
    const done = tasks.filter(t => t.status === 'Completed' && new Date(t.updatedAt) >= day && new Date(t.updatedAt) < next).length;
    return { day: day.toLocaleDateString('en', { weekday: 'short' }), created, done };
  });
  res.json({ stats: { ...counts, completion: counts.total ? Math.round(counts.completed / counts.total * 100) : 0 }, activity, recent: [...tasks].sort((a,b) => b.createdAt-a.createdAt).slice(0,5), upcoming: tasks.filter(t => t.status !== 'Completed' && t.dueDate && new Date(t.dueDate) >= today).sort((a,b) => new Date(a.dueDate)-new Date(b.dueDate)).slice(0,5) });
}

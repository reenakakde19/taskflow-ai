import { validationResult } from 'express-validator';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const issueToken = user => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const present = user => ({ id: user._id, name: user.name, email: user.email, createdAt: user.createdAt });
function validate(req) {
  const result = validationResult(req);
  if (!result.isEmpty()) { const err = new Error(result.array()[0].msg); err.status = 400; throw err; }
}
export async function register(req, res, next) {
  try {
    validate(req);
    const { name, email, password } = req.body;
    if (await User.exists({ email: email.toLowerCase() })) return res.status(409).json({ message: 'An account with this email already exists' });
    const user = await User.create({ name, email, password });
    res.status(201).json({ token: issueToken(user), user: present(user) });
  } catch (e) { next(e); }
}
export async function login(req, res, next) {
  try {
    validate(req);
    const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(req.body.password))) return res.status(401).json({ message: 'Email or password is incorrect' });
    res.json({ token: issueToken(user), user: present(user) });
  } catch (e) { next(e); }
}
export function me(req, res) { res.json({ user: present(req.user) }); }

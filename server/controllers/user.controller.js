import User from '../models/user.model.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { escapeRegex } from '../utils/regex.js';
import { ok } from '../utils/respond.js';

const ROLES = ['customer', 'provider', 'admin'];

export const getUsers = asyncHandler(async (req, res) => {
  const { role, search } = req.query;
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = 20;

  const filter = {};
  if (ROLES.includes(role)) filter.role = role;
  if (typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);
  ok(res, { users, total, page });
});

export const toggleUserStatus = asyncHandler(async (req, res) => {
  if (req.params.id === String(req.user._id)) {
    throw new AppError('You cannot deactivate your own account', 400);
  }
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });
  ok(res, user);
});

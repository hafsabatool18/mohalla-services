import crypto from 'node:crypto';
import User from '../models/user.model.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import sendEmail from '../utils/email.js';
import { signToken } from '../utils/token.js';
import { ok, okMessage } from '../utils/respond.js';

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
const clientUrl = () => (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  // The role is never read from the body, it is always customer
  const user = await User.create({ name, email, password, phone, role: 'customer' });
  ok(res, { token: signToken(user._id), user }, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    throw new AppError('Email and password are required', 400);
  }
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new AppError('Invalid email or password', 401);
  if (!user.isActive) throw new AppError('Your account has been deactivated', 403);
  ok(res, { token: signToken(user._id), user });
});

export const getMe = asyncHandler(async (req, res) => {
  ok(res, req.user);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  if (name !== undefined) req.user.name = name;
  if (phone !== undefined) req.user.phone = phone;
  await req.user.save(); // Model rules (name length, phone format) apply here as well
  ok(res, req.user);
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (typeof email === 'string') {
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (user && user.isActive) {
      const token = crypto.randomBytes(32).toString('hex');
      user.resetToken = hashToken(token);
      user.resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000);
      await user.save({ validateBeforeSave: false });
      try {
        await sendEmail({
          to: user.email,
          subject: 'Reset your Mohalla password',
          text: `Open this link within 15 minutes: ${clientUrl()}/reset-password/${token}`,
        });
      } catch (err) {
        console.error('Reset email failed:', err.message);
      }
    }
  }
  // Same response whether the email exists or not, so nobody can discover registered emails
  okMessage(res, 'If this email exists, a reset link has been sent');
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;
  if (typeof password !== 'string' || password.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400);
  }
  const user = await User.findOne({
    resetToken: hashToken(req.params.token),
    resetTokenExpiry: { $gt: new Date() },
  }).select('+password +resetToken +resetTokenExpiry');
  if (!user) throw new AppError('Reset link is invalid or has expired', 400);

  user.password = password; // The model hashes the password with bcrypt on save
  user.resetToken = undefined;
  user.resetTokenExpiry = undefined;
  await user.save();
  okMessage(res, 'Password updated, please login');
});

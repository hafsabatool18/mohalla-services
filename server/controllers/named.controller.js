import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ok } from '../utils/respond.js';

export const makeNamedController = (Model, label) => ({
  list: asyncHandler(async (req, res) => {
    const showAll = req.query.all === 'true' && req.user?.role === 'admin';
    const items = await Model.find(showAll ? {} : { isActive: true }).sort({ name: 1 });
    ok(res, items);
  }),

  create: asyncHandler(async (req, res) => {
    const item = await Model.create({ name: req.body.name }); // A duplicate name returns 409 'name already exists'
    ok(res, item, 201);
  }),

  toggle: asyncHandler(async (req, res) => {
    const item = await Model.findById(req.params.id);
    if (!item) throw new AppError(`${label} not found`, 404);
    item.isActive = !item.isActive;
    await item.save();
    ok(res, item);
  }),
});

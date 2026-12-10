import Provider from '../models/provider.model.js';
import User from '../models/user.model.js';
import Category from '../models/category.model.js';
import City from '../models/city.model.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import notify from '../utils/notify.js';
import { signToken } from '../utils/token.js';
import { escapeRegex } from '../utils/regex.js';
import { ok } from '../utils/respond.js';
import { uploadImage } from '../config/cloudinary.js';

const PUBLIC_HIDE = '-cnicNumber -cnicImage';
const PUBLIC_POPULATE = [
  { path: 'user', select: 'name isActive' },
  { path: 'category', select: 'name' },
  { path: 'city', select: 'name' },
];
const FULL_POPULATE = [
  { path: 'user', select: 'name email phone' },
  { path: 'category', select: 'name' },
  { path: 'city', select: 'name' },
];

const isId = (value) => typeof value === 'string' && /^[0-9a-fA-F]{24}$/.test(value);

const notifyAdmins = async (message) => {
  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  await Promise.all(admins.map((a) => notify(a._id, message, 'verification', '/admin/providers')));
};

// ---------- public
export const getProviders = asyncHandler(async (req, res) => {
  const { category, city, search, sort } = req.query;
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = 9;

  const filter = { verificationStatus: 'approved' };
  if (isId(category)) filter.category = category;
  if (isId(city)) filter.city = city;

  // deactivate kiye hue users ke providers search mein nahi aate
  filter.user = { $nin: await User.distinct('_id', { role: 'provider', isActive: false }) };

  // naam ya description se search
  if (typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    const byName = await User.distinct('_id', { role: 'provider', isActive: true, name: pattern });
    filter.$or = [{ description: pattern }, { user: { $in: byName } }];
  }

  const sorts = { price_low: { price: 1 }, price_high: { price: -1 } };
  const order = { ...(sorts[sort] || { avgRating: -1, reviewCount: -1 }), _id: 1 }; // _id: pages ki tarteeb pakki

  const [providers, total] = await Promise.all([
    Provider.find(filter)
      .select(PUBLIC_HIDE)
      .populate([{ path: 'user', select: 'name' }, ...PUBLIC_POPULATE.slice(1)])
      .sort(order)
      .skip((page - 1) * limit)
      .limit(limit),
    Provider.countDocuments(filter),
  ]);
  ok(res, { providers, total, page });
});

export const getProviderById = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new AppError('Provider not found', 404);
  const provider = await Provider.findOne({ _id: req.params.id, verificationStatus: 'approved' })
    .select(PUBLIC_HIDE)
    .populate(PUBLIC_POPULATE);
  if (!provider || !provider.user.isActive) throw new AppError('Provider not found', 404);

  const data = provider.toObject();
  data.user = { _id: data.user._id, name: data.user.name }; // isActive bahar nahi jata
  ok(res, data);
});

// multipart form: text fields + cnicImage file
export const registerProvider = asyncHandler(async (req, res) => {
  const { name, email, password, phone, category, city, price, description, cnicNumber } = req.body;
  if (!req.file) throw new AppError('CNIC image is required', 400);
  if (!isId(category) || !isId(city)) throw new AppError('Choose a service and a city', 400);

  const [cat, ct] = await Promise.all([
    Category.findOne({ _id: category, isActive: true }),
    City.findOne({ _id: city, isActive: true }),
  ]);
  if (!cat) throw new AppError('Choose a valid service', 400);
  if (!ct) throw new AppError('Choose a valid city', 400);

  const user = await User.create({ name, email, password, phone, role: 'provider' });
  try {
    const cnicImage = await uploadImage(req.file.buffer, 'mohalla/cnic');
    await Provider.create({ user: user._id, category, city, price, description, cnicNumber, cnicImage });
  } catch (err) {
    await User.deleteOne({ _id: user._id }); // adhura account na rahe
    throw err;
  }

  await notifyAdmins(`New provider ${user.name} is waiting for verification`);
  ok(res, { token: signToken(user._id), user }, 201);
});
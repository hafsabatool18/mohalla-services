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

  // Providers whose user account is deactivated are not shown in search
  filter.user = { $nin: await User.distinct('_id', { role: 'provider', isActive: false }) };

  // Search by provider name or description
  if (typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    const byName = await User.distinct('_id', { role: 'provider', isActive: true, name: pattern });
    filter.$or = [{ description: pattern }, { user: { $in: byName } }];
  }

  const sorts = { price_low: { price: 1 }, price_high: { price: -1 } };
  const order = { ...(sorts[sort] || { avgRating: -1, reviewCount: -1 }), _id: 1 }; // _id keeps the page order stable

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
  data.user = { _id: data.user._id, name: data.user.name }; // isActive is not exposed in the response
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

// ---------- Provider's own profile

const findMine = async (req) => {
  const provider = await Provider.findOne({ user: req.user._id });
  if (!provider) throw new AppError('Provider profile not found', 404);
  return provider;
};

// Update price, description, category and city
const applyEdits = async (provider, body) => {
  const { price, description, category, city } = body;

  if (price !== undefined && price !== '') provider.price = price;
  if (description !== undefined) provider.description = description;

  if (category) {
    if (!isId(category) || !(await Category.exists({ _id: category, isActive: true }))) {
      throw new AppError('Choose a valid service', 400);
    }
    provider.category = category;
  }

  if (city) {
    if (!isId(city) || !(await City.exists({ _id: city, isActive: true }))) {
      throw new AppError('Choose a valid city', 400);
    }
    provider.city = city;
  }
};

export const getMyProfile = asyncHandler(async (req, res) => {
  const provider = await Provider.findOne({ user: req.user._id }).populate(FULL_POPULATE);
  if (!provider) throw new AppError('Provider profile not found', 404);
  ok(res, provider);
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const provider = await findMine(req);
  await applyEdits(provider, req.body);
  await provider.save();
  ok(res, await provider.populate(FULL_POPULATE));
});

// Send a rejected profile for verification again
export const resubmitProfile = asyncHandler(async (req, res) => {
  const provider = await findMine(req);

  if (provider.verificationStatus !== 'rejected') {
    throw new AppError('Only a rejected profile can be resubmitted', 400);
  }

  await applyEdits(provider, req.body);

  if (req.body.cnicNumber) provider.cnicNumber = req.body.cnicNumber;
  if (req.file) provider.cnicImage = await uploadImage(req.file.buffer, 'mohalla/cnic');

  provider.verificationStatus = 'pending';
  provider.rejectionReason = undefined;

  await provider.save();
  await notifyAdmins(`${req.user.name} sent the profile again for verification`);
  ok(res, await provider.populate(FULL_POPULATE));
});

// ---------- Admin

const STATUSES = ['pending', 'approved', 'rejected'];

export const getProvidersForAdmin = asyncHandler(async (req, res) => {
  const status = STATUSES.includes(req.query.status) ? req.query.status : 'pending';

  const providers = await Provider.find({ verificationStatus: status })
    .sort({ createdAt: -1 })
    .populate(FULL_POPULATE);

  ok(res, providers);
});

const findForReview = async (id) => {
  if (!isId(id)) throw new AppError('Provider not found', 404);

  const provider = await Provider.findById(id);
  if (!provider) throw new AppError('Provider not found', 404);

  return provider;
};

export const approveProvider = asyncHandler(async (req, res) => {
  const provider = await findForReview(req.params.id);

  provider.verificationStatus = 'approved';
  provider.rejectionReason = undefined;

  await provider.save();

  await notify(
    provider.user,
    'Your provider profile has been approved',
    'verification',
    '/provider/dashboard'
  );

  ok(res, await provider.populate(FULL_POPULATE));
});

export const rejectProvider = asyncHandler(async (req, res) => {
  const reason = typeof req.body.reason === 'string' ? req.body.reason.trim() : '';

  if (reason.length < 3) {
    throw new AppError('Please write a reason for rejection', 400);
  }

  const provider = await findForReview(req.params.id);

  provider.verificationStatus = 'rejected';
  provider.rejectionReason = reason;

  await provider.save();

  await notify(
    provider.user,
    `Your profile was rejected: ${reason.slice(0, 120)}`,
    'verification',
    '/provider/profile'
  );

  ok(res, await provider.populate(FULL_POPULATE));
});

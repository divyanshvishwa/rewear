const { z } = require('zod');
const Listing = require('../models/Listing');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { cloudinary } = require('../config/cloudinary');

const listingSchema = z.object({
  title: z.string().min(2).max(120),
  brand: z.string().max(80).optional().default(''),
  category: z.enum(Listing.CATEGORIES),
  gender: z.enum(Listing.GENDERS).optional().default('unisex'),
  size: z.string().min(1).max(20),
  condition: z.enum(Listing.CONDITIONS),
  color: z.string().max(40).optional().default(''),
  material: z.string().max(80).optional().default(''),
  description: z.string().max(2000).optional().default(''),
  tags: z.union([z.array(z.string()), z.string()]).optional(),
  swapValue: z.coerce.number().min(0).optional().default(0),
  city: z.string().optional().default(''),
  country: z.string().optional().default(''),
  lng: z.coerce.number().optional(),
  lat: z.coerce.number().optional(),
});

const normalizeTags = (tags) =>
  Array.isArray(tags)
    ? tags
    : typeof tags === 'string' && tags.length
    ? tags.split(',').map((t) => t.trim()).filter(Boolean)
    : [];

exports.schemas = { listingSchema };

exports.createListing = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) throw new AppError('At least one image is required', 400);

  const data = listingSchema.parse(req.body);
  const images = req.files.map((f) => ({ url: f.path || f.url, publicId: f.filename || f.public_id || '' }));

  const listing = await Listing.create({
    owner: req.user._id,
    title: data.title,
    brand: data.brand,
    category: data.category,
    gender: data.gender,
    size: data.size,
    condition: data.condition,
    color: data.color,
    material: data.material,
    description: data.description,
    tags: normalizeTags(data.tags),
    swapValue: data.swapValue,
    images,
    location: {
      city: data.city || req.user.location?.city || '',
      country: data.country || req.user.location?.country || '',
      coords: {
        type: 'Point',
        coordinates: [
          data.lng ?? req.user.location?.coords?.coordinates?.[0] ?? 0,
          data.lat ?? req.user.location?.coords?.coordinates?.[1] ?? 0,
        ],
      },
    },
  });

  res.status(201).json({ success: true, listing });
});

exports.getListings = asyncHandler(async (req, res) => {
  const {
    q,
    category,
    gender,
    size,
    condition,
    brand,
    city,
    minValue,
    maxValue,
    sort = '-createdAt',
    page = 1,
    limit = 24,
    near, // "lng,lat"
    maxDistance = 50, // km
    owner,
    status = 'available',
  } = req.query;

  const filter = { isApproved: true };
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (gender) filter.gender = gender;
  if (size) filter.size = size;
  if (condition) filter.condition = condition;
  if (brand) filter.brand = new RegExp(brand, 'i');
  if (city) filter['location.city'] = new RegExp(`^${city}$`, 'i');
  if (owner) filter.owner = owner;
  if (minValue || maxValue) {
    filter.swapValue = {};
    if (minValue) filter.swapValue.$gte = Number(minValue);
    if (maxValue) filter.swapValue.$lte = Number(maxValue);
  }
  if (q) filter.$text = { $search: q };

  if (near) {
    const [lng, lat] = near.split(',').map(Number);
    if (!Number.isNaN(lng) && !Number.isNaN(lat)) {
      filter['location.coords'] = {
        $near: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: Number(maxDistance) * 1000,
        },
      };
    }
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Listing.find(filter)
      .populate('owner', 'name avatar location ratingAverage')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit)),
    Listing.countDocuments(filter),
  ]);

  res.json({
    success: true,
    items,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
  });
});

exports.getListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate(
    'owner',
    'name avatar bio location ratingAverage ratingCount'
  );
  if (!listing) throw new AppError('Listing not found', 404);
  Listing.updateOne({ _id: listing._id }, { $inc: { views: 1 } }).catch(() => {});
  res.json({ success: true, listing });
});

exports.updateListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new AppError('Listing not found', 404);
  if (listing.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    throw new AppError('Not allowed', 403);

  const allowed = [
    'title',
    'brand',
    'category',
    'gender',
    'size',
    'condition',
    'color',
    'material',
    'description',
    'tags',
    'swapValue',
    'status',
  ];
  allowed.forEach((k) => {
    if (req.body[k] !== undefined) {
      listing[k] = k === 'tags' ? normalizeTags(req.body[k]) : req.body[k];
    }
  });
  if (req.body.city) listing.location.city = req.body.city;
  if (req.body.country) listing.location.country = req.body.country;

  if (req.files && req.files.length) {
    const newImgs = req.files.map((f) => ({
      url: f.path || f.url,
      publicId: f.filename || f.public_id || '',
    }));
    listing.images = [...listing.images, ...newImgs].slice(0, 6);
  }

  await listing.save();
  res.json({ success: true, listing });
});

exports.deleteListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new AppError('Listing not found', 404);
  if (listing.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    throw new AppError('Not allowed', 403);

  await Promise.all(
    (listing.images || []).map((img) =>
      img.publicId ? cloudinary.uploader.destroy(img.publicId).catch(() => {}) : null
    )
  );
  await listing.deleteOne();
  res.json({ success: true });
});

exports.getMyListings = asyncHandler(async (req, res) => {
  const items = await Listing.find({ owner: req.user._id }).sort('-createdAt');
  res.json({ success: true, items });
});

exports.getTrending = asyncHandler(async (_req, res) => {
  const items = await Listing.find({ isApproved: true, status: 'available' })
    .sort('-views -favoritesCount -createdAt')
    .limit(12)
    .populate('owner', 'name avatar');
  res.json({ success: true, items });
});

exports.getRecommended = asyncHandler(async (req, res) => {
  const prefs = req.user.preferences || [];
  const filter = { isApproved: true, status: 'available', owner: { $ne: req.user._id } };
  if (prefs.length) filter.tags = { $in: prefs.map((p) => p.toLowerCase()) };
  const items = await Listing.find(filter).limit(12).populate('owner', 'name avatar');
  res.json({ success: true, items });
});

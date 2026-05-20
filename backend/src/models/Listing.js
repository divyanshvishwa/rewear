const mongoose = require('mongoose');

const CATEGORIES = [
  'tops',
  'bottoms',
  'dresses',
  'outerwear',
  'footwear',
  'accessories',
  'bags',
  'activewear',
  'other',
];

const CONDITIONS = ['new-with-tags', 'like-new', 'gently-used', 'used', 'worn'];
const GENDERS = ['men', 'women', 'unisex', 'kids'];
const STATUSES = ['available', 'pending', 'swapped', 'removed'];

const listingSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
      },
    ],
    brand: { type: String, trim: true, default: '' },
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    gender: { type: String, enum: GENDERS, default: 'unisex', index: true },
    size: { type: String, required: true, trim: true },
    condition: { type: String, enum: CONDITIONS, required: true },
    color: { type: String, default: '' },
    material: { type: String, default: '' },
    description: { type: String, maxlength: 2000, default: '' },
    tags: [{ type: String, lowercase: true, trim: true }],
    swapValue: { type: Number, default: 0, min: 0 }, // estimated value in USD-equivalent
    status: { type: String, enum: STATUSES, default: 'available', index: true },
    location: {
      city: { type: String, default: '', index: true },
      country: { type: String, default: '' },
      coords: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], default: [0, 0] },
      },
    },
    views: { type: Number, default: 0 },
    favoritesCount: { type: Number, default: 0 },
    isApproved: { type: Boolean, default: true },
  },
  { timestamps: true }
);

listingSchema.index({ 'location.coords': '2dsphere' });
listingSchema.index({ title: 'text', description: 'text', brand: 'text', tags: 'text' });

listingSchema.statics.CATEGORIES = CATEGORIES;
listingSchema.statics.CONDITIONS = CONDITIONS;
listingSchema.statics.GENDERS = GENDERS;
listingSchema.statics.STATUSES = STATUSES;

module.exports = mongoose.model('Listing', listingSchema);

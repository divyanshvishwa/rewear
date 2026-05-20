/* eslint-disable no-console */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Listing = require('../models/Listing');

const IMG = (seed, w = 800) => `https://picsum.photos/seed/${seed}/${w}/${w}`;
// Curated Unsplash photo IDs matched to each listing (in same order as `listingsData`)
const UN = (id, w = 800) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;
const LISTING_IMAGES = [
  // 0 Vintage Levi's denim jacket
  ['1591047139829-d91aecb6caea', '1543076447-215ad9ba6923'],
  // 1 Linen wide-leg trousers
  ['1594633312681-425c7b97ccd1', '1604176354204-9268737828e4'],
  // 2 Oversized wool / camel coat
  ['1544022613-e87ca75a784a', '1539533018447-63fcce2678e3'],
  // 3 Y2K cargo mini skirt (khaki)
  ['1551488831-00ddcb6c6bd3', '1551489186-cf8726f514f8'],
  // 4 Patagonia retro-X fleece
  ['1542327897-d73f4005b533', '1606902965551-dce093cda6e7'],
  // 5 Nike Air Max 90 white sneakers
  ['1542291026-7eec264c27ff', '1600269452121-4f2416e55c28'],
  // 6 Silk slip dress (forest green)
  ['1595777457583-95e059d581b8', '1572804013427-4d7ca7268217'],
  // 7 Ralph Lauren light blue oxford shirt
  ['1603252109303-2751441dd157', '1620012253295-c15cc3e65df4'],
  // 8 Carhartt detroit / brown workwear jacket
  ['1551028719-00167b16eac5', '1591047139829-d91aecb6caea'],
  // 9 Cashmere charcoal crewneck sweater
  ['1620799140408-edc6dcb6d633', '1576566588028-4147f3842f27'],
  // 10 Leather tan crossbody bag
  ['1584917865442-de89df76afd3', '1591561954557-26941169b49e'],
  // 11 Adidas Sambas black/white sneakers
  ['1525966222134-fcfa99b8ae77', '1542272604-787c3835535d'],
];

const usersData = [
  { name: 'Admin', email: 'admin@rewear.io', password: 'Admin@123', role: 'admin', bio: 'ReWear platform admin.', location: { city: 'Bengaluru', country: 'India', coords: { type: 'Point', coordinates: [77.5946, 12.9716] } } },
  { name: 'Aarav Sharma', email: 'aarav@rewear.io', password: 'Password@1', bio: 'Vintage lover. Bandra street style.', preferences: ['vintage', 'streetwear'], location: { city: 'Mumbai', country: 'India', coords: { type: 'Point', coordinates: [72.8777, 19.0760] } } },
  { name: 'Ishaan Verma', email: 'ishaan@rewear.io', password: 'Password@1', bio: 'Minimalist closet, sustainable fashion.', preferences: ['minimal'], location: { city: 'Pune', country: 'India', coords: { type: 'Point', coordinates: [73.8567, 18.5204] } } },
  { name: 'Mira Patel', email: 'mira@rewear.io', password: 'Password@1', bio: 'Color enthusiast. Y2K vibes.', preferences: ['y2k', 'colorful'], location: { city: 'Delhi', country: 'India', coords: { type: 'Point', coordinates: [77.2090, 28.6139] } } },
  { name: 'Kabir Nair', email: 'kabir@rewear.io', password: 'Password@1', bio: 'Outdoor gear and denim.', preferences: ['denim', 'outdoor'], location: { city: 'Bengaluru', country: 'India', coords: { type: 'Point', coordinates: [77.5946, 12.9716] } } },
];

const listingsData = [
  { title: 'Vintage Levi’s 501 Denim Jacket', brand: 'Levi’s', category: 'outerwear', gender: 'unisex', size: 'M', condition: 'gently-used', color: 'Indigo', material: 'Denim', tags: ['vintage','denim','levis'], swapValue: 2400, description: 'Classic indigo trucker jacket, faded just right.' },
  { title: 'Linen Wide-Leg Trousers', brand: 'COS', category: 'bottoms', gender: 'women', size: 'S', condition: 'like-new', color: 'Sand', material: 'Linen', tags: ['linen','minimal'], swapValue: 1800, description: 'Breathable summer trousers, worn twice.' },
  { title: 'Oversized Wool Coat', brand: 'Acne Studios', category: 'outerwear', gender: 'women', size: 'M', condition: 'like-new', color: 'Camel', material: 'Wool', tags: ['coat','minimal','luxury'], swapValue: 2950, description: 'Warm, drapey, timeless silhouette.' },
  { title: 'Y2K Cargo Mini Skirt', brand: 'Diesel', category: 'bottoms', gender: 'women', size: 'XS', condition: 'used', color: 'Khaki', material: 'Cotton', tags: ['y2k','cargo'], swapValue: 1500, description: 'Iconic early-2000s cargo skirt.' },
  { title: 'Patagonia Retro-X Fleece', brand: 'Patagonia', category: 'outerwear', gender: 'men', size: 'L', condition: 'gently-used', color: 'Natural', material: 'Recycled polyester', tags: ['outdoor','fleece'], swapValue: 2600, description: 'Cozy fleece for chilly mornings.' },
  { title: 'Nike Air Max 90 — Triple White', brand: 'Nike', category: 'footwear', gender: 'unisex', size: '10', condition: 'gently-used', color: 'White', material: 'Leather/Mesh', tags: ['sneakers','nike'], swapValue: 2500, description: 'Clean white AM90s, light creasing.' },
  { title: 'Silk Slip Dress', brand: 'Reformation', category: 'dresses', gender: 'women', size: 'S', condition: 'like-new', color: 'Forest Green', material: 'Silk', tags: ['silk','dress','reformation'], swapValue: 2800, description: 'Bias cut, gorgeous drape.' },
  { title: 'Ralph Lauren Oxford Shirt', brand: 'Ralph Lauren', category: 'tops', gender: 'men', size: 'M', condition: 'gently-used', color: 'Light Blue', material: 'Cotton', tags: ['oxford','classic'], swapValue: 1600, description: 'Crisp blue oxford, classic fit.' },
  { title: 'Carhartt Detroit Jacket', brand: 'Carhartt', category: 'outerwear', gender: 'unisex', size: 'L', condition: 'used', color: 'Brown', material: 'Canvas', tags: ['workwear','carhartt'], swapValue: 2700, description: 'Broken-in workwear classic.' },
  { title: 'Cashmere Crewneck Sweater', brand: 'Uniqlo', category: 'tops', gender: 'unisex', size: 'M', condition: 'like-new', color: 'Charcoal', material: 'Cashmere', tags: ['cashmere','minimal'], swapValue: 2200, description: 'Buttery soft, no pilling.' },
  { title: 'Leather Crossbody Bag', brand: 'Coach', category: 'bags', gender: 'women', size: 'OS', condition: 'gently-used', color: 'Tan', material: 'Leather', tags: ['bag','leather'], swapValue: 2900, description: 'Patina just starting — character!' },
  { title: 'Adidas Sambas — OG', brand: 'Adidas', category: 'footwear', gender: 'unisex', size: '9', condition: 'gently-used', color: 'Black/White', material: 'Leather', tags: ['sneakers','adidas'], swapValue: 2300, description: 'Classic sambas with the look.' },
];

async function run() {
  await connectDB();
  console.log('Wiping data…');
  await Promise.all([User.deleteMany({}), Listing.deleteMany({})]);

  console.log('Creating users…');
  const users = [];
  for (const u of usersData) {
    const created = await User.create({
      ...u,
      avatar: { url: `https://i.pravatar.cc/200?u=${u.email}`, publicId: '' },
    });
    users.push(created);
  }

  console.log('Creating listings…');
  const owners = users.filter((u) => u.role !== 'admin');
  for (let i = 0; i < listingsData.length; i++) {
    const owner = owners[i % owners.length];
    const data = listingsData[i];
    await Listing.create({
      ...data,
      owner: owner._id,
      images: (LISTING_IMAGES[i] || []).map((id) => ({ url: UN(id), publicId: '' })),
      location: owner.location,
    });
  }

  console.log('✓ Seed complete.');
  console.log(`Admin login: admin@rewear.io / Admin@123`);
  console.log(`User login : aarav@rewear.io / Password@1`);
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

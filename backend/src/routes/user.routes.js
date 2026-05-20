const router = require('express').Router();
const ctrl = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { upload } = require('../config/cloudinary');

router.get('/me', protect, ctrl.getMe);
router.patch('/me', protect, validate({ body: ctrl.schemas.updateProfileSchema }), ctrl.updateMe);
router.patch('/me/avatar', protect, upload.single('avatar'), ctrl.updateAvatar);

router.get('/me/wishlist', protect, ctrl.getWishlist);
router.post('/me/wishlist/:listingId', protect, ctrl.toggleWishlist);

router.get('/me/recently-viewed', protect, ctrl.getRecentlyViewed);
router.post('/me/recently-viewed/:listingId', protect, ctrl.recordView);

router.post('/:id/rate', protect, ctrl.rateUser);
router.get('/:id', ctrl.getUserById);

module.exports = router;

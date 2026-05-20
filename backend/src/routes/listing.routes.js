const router = require('express').Router();
const ctrl = require('../controllers/listingController');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.get('/', ctrl.getListings);
router.get('/trending', ctrl.getTrending);
router.get('/recommended', protect, ctrl.getRecommended);
router.get('/mine', protect, ctrl.getMyListings);
router.get('/:id', ctrl.getListing);

router.post('/', protect, upload.array('images', 6), ctrl.createListing);
router.patch('/:id', protect, upload.array('images', 6), ctrl.updateListing);
router.delete('/:id', protect, ctrl.deleteListing);

module.exports = router;

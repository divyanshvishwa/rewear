const router = require('express').Router();
const ctrl = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect, restrictTo('admin'));

router.get('/stats', ctrl.stats);
router.get('/users', ctrl.listUsers);
router.patch('/users/:id/role', ctrl.toggleUserRole);
router.delete('/users/:id', ctrl.deleteUser);

router.get('/listings', ctrl.listListings);
router.patch('/listings/:id/moderate', ctrl.moderateListing);

router.get('/reports', ctrl.listReports);
router.patch('/reports/:id', ctrl.updateReport);

router.get('/swaps', ctrl.listSwaps);

module.exports = router;

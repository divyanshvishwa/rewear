const router = require('express').Router();
const ctrl = require('../controllers/swapController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', ctrl.getMySwaps);
router.get('/suggestions', ctrl.getBalancingSuggestions);
router.get('/:id', ctrl.getSwap);
router.post('/', ctrl.createSwap);
router.patch('/:id/status', ctrl.updateSwapStatus);

module.exports = router;

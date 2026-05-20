const router = require('express').Router();
const ctrl = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', ctrl.create);
router.get('/mine', ctrl.listMine);

module.exports = router;

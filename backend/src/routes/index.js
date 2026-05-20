const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/listings', require('./listing.routes'));
router.use('/swaps', require('./swap.routes'));
router.use('/messages', require('./message.routes'));
router.use('/notifications', require('./notification.routes'));
router.use('/reports', require('./report.routes'));
router.use('/admin', require('./admin.routes'));

router.get('/health', (_req, res) => res.json({ ok: true, ts: Date.now() }));

module.exports = router;

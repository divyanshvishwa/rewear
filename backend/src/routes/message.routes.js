const router = require('express').Router();
const ctrl = require('../controllers/messageController');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.use(protect);

router.get('/', ctrl.getConversations);
router.post('/', ctrl.getOrCreateConversation);
router.get('/:id', ctrl.getMessages);
router.post('/:id/messages', upload.array('images', 4), ctrl.sendMessage);

module.exports = router;

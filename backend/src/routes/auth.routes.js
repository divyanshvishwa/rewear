const router = require('express').Router();
const ctrl = require('../controllers/authController');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

router.post('/register', validate({ body: ctrl.schemas.registerSchema }), ctrl.register);
router.post('/login', validate({ body: ctrl.schemas.loginSchema }), ctrl.login);
router.post('/logout', ctrl.logout);
router.get('/me', protect, ctrl.me);
router.post('/forgot-password', validate({ body: ctrl.schemas.forgotSchema }), ctrl.forgotPassword);
router.post('/reset-password/:token', validate({ body: ctrl.schemas.resetSchema }), ctrl.resetPassword);

module.exports = router;

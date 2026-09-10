const { Router } = require('express');
const { authenticate } = require('../middleware/auth');
const { getMe, deleteMe, getReferral } = require('../controllers/userController');

const router = Router();
router.get('/me', authenticate, getMe);
router.delete('/me', authenticate, deleteMe);
router.get('/referral', authenticate, getReferral);

module.exports = router;

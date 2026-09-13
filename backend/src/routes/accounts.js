const { Router } = require('express');
const { authenticate } = require('../middleware/auth');
const { getMyPosts, disconnect, bindHandle } = require('../controllers/accountController');

const router = Router();
router.get('/posts', authenticate, getMyPosts);
router.post('/disconnect', authenticate, disconnect);
router.post('/handle', authenticate, bindHandle);

module.exports = router;

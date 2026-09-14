const { Router } = require('express');
const { authenticate } = require('../middleware/auth');
const { getMyPosts, disconnect, bindHandle, listTargets, addTarget, removeTarget } = require('../controllers/accountController');

const router = Router();
router.get('/posts', authenticate, getMyPosts);
router.post('/disconnect', authenticate, disconnect);
router.post('/handle', authenticate, bindHandle);
router.get('/targets', authenticate, listTargets);
router.post('/targets', authenticate, addTarget);
router.delete('/targets/:id', authenticate, removeTarget);

module.exports = router;

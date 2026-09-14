const { Router } = require('express');
const { authenticate } = require('../middleware/auth');
const { getDue, report } = require('../controllers/retentionController');

const router = Router();
router.get('/due', authenticate, getDue);
router.post('/report', authenticate, report);

module.exports = router;

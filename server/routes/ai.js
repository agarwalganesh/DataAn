const express = require('express');
const router = express.Router();
const { generateInsights } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.post('/insights', protect, generateInsights);

module.exports = router;

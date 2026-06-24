const express = require('express');
const router = express.Router();
const { saveAnalysis, getAnalysisHistory, getAnalysisById, deleteAnalysis } = require('../controllers/analysisController');
const { protect } = require('../middleware/auth');

router.post('/save', protect, saveAnalysis);
router.get('/history', protect, getAnalysisHistory);
router.get('/:id', protect, getAnalysisById);
router.delete('/:id', protect, deleteAnalysis);

module.exports = router;

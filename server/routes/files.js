const express = require('express');
const router = express.Router();
const { uploadFile, getMyUploads, getUploadById, deleteUpload } = require('../controllers/fileController');
const { protect } = require('../middleware/auth');

router.post('/upload', protect, uploadFile);
router.get('/my-uploads', protect, getMyUploads);
router.get('/:id', protect, getUploadById);
router.delete('/:id', protect, deleteUpload);

module.exports = router;

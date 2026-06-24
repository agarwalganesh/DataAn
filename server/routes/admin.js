const express = require('express');
const router = express.Router();
const { getAllUsers, deleteUser, getAllUploads, getPlatformStats } = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

router.get('/users', protect, admin, getAllUsers);
router.delete('/users/:id', protect, admin, deleteUser);
router.get('/files', protect, admin, getAllUploads);
router.get('/stats', protect, admin, getPlatformStats);

module.exports = router;

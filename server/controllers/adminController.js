const User = require('../models/User');
const Upload = require('../models/Upload');
const Analysis = require('../models/Analysis');
const fs = require('fs');

/**
 * @desc    Get all users
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    console.error('Admin Fetch Users Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Delete user & cascade delete uploads & analyses
 * @route   DELETE /api/admin/users/:id
 * @access  Private/Admin
 */
const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    if (userId.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own admin account' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Cascade delete uploads and physical files
    const userUploads = await Upload.find({ userId });
    for (const uploadItem of userUploads) {
      if (fs.existsSync(uploadItem.fileUrl)) {
        try {
          fs.unlinkSync(uploadItem.fileUrl);
        } catch (fileErr) {
          console.error(`Failed to delete physical file: ${uploadItem.fileUrl}`, fileErr);
        }
      }
      await uploadItem.deleteOne();
    }

    // Delete analyses
    await Analysis.deleteMany({ userId });

    // Delete user
    await user.deleteOne();

    res.json({ success: true, message: 'User and all associated uploads/analyses deleted successfully' });
  } catch (error) {
    console.error('Admin Delete User Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get all uploaded files on the platform
 * @route   GET /api/admin/files
 * @access  Private/Admin
 */
const getAllUploads = async (req, res) => {
  try {
    const uploads = await Upload.find({})
      .populate('userId', 'name email')
      .select('-parsedData') // Exclude cell records to keep payload small
      .sort({ createdAt: -1 });

    res.json({ success: true, count: uploads.length, uploads });
  } catch (error) {
    console.error('Admin Fetch Uploads Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get dashboard metrics & stats
 * @route   GET /api/admin/stats
 * @access  Private/Admin
 */
const getPlatformStats = async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const adminCount = await User.countDocuments({ role: 'admin' });
    const uploadCount = await Upload.countDocuments();
    const analysisCount = await Analysis.countDocuments();

    // Summarize bytes/storage sizes
    const uploads = await Upload.find({}).select('fileUrl');
    let totalStorageBytes = 0;
    uploads.forEach((item) => {
      if (fs.existsSync(item.fileUrl)) {
        try {
          const stats = fs.statSync(item.fileUrl);
          totalStorageBytes += stats.size;
        } catch (e) {
          // ignore stat errors
        }
      }
    });

    res.json({
      success: true,
      stats: {
        totalUsers: userCount,
        totalAdmins: adminCount,
        totalUploads: uploadCount,
        totalAnalyses: analysisCount,
        storageUsedKb: Math.round((totalStorageBytes / 1024) * 100) / 100,
      },
    });
  } catch (error) {
    console.error('Admin Fetch Stats Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllUsers,
  deleteUser,
  getAllUploads,
  getPlatformStats,
};

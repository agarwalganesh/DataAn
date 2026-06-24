const multer = require('multer');
const path = require('path');
const fs = require('fs');
const parseExcel = require('../utils/parseExcel');
const Upload = require('../models/Upload');
const Analysis = require('../models/Analysis');

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage engine configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  },
});

// File filter to allow only Excel extensions
const fileFilter = (req, file, cb) => {
  const filetypes = /xlsx|xls|vnd.openxmlformats-officedocument.spreadsheetml.sheet|vnd.ms-excel/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (extname || mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only Excel spreadsheet files (.xls, .xlsx) are allowed!'));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB limit
}).single('excelFile');

/**
 * @desc    Upload & parse Excel file
 * @route   POST /api/files/upload
 * @access  Private
 */
const uploadFile = (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an Excel file' });
    }

    try {
      const filePath = req.file.path;
      
      // Parse file using utility
      const parsedData = parseExcel(filePath);

      // Save upload metadata and parsed sheets to DB using exact model spec
      const newUpload = await Upload.create({
        userId: req.user._id,
        fileName: req.file.originalname,
        fileUrl: filePath, // Stores the path on the disk as fileUrl
        fileSize: req.file.size,
        columns: parsedData.headers,
        parsedData: parsedData.data, // Stores the parsed rows JSON array
        rowCount: parsedData.rowCount,
      });

      res.status(201).json({
        success: true,
        message: 'File uploaded and parsed successfully',
        upload: {
          _id: newUpload._id,
          fileName: newUpload.fileName,
          columns: newUpload.columns,
          rowCount: newUpload.rowCount,
          fileSize: newUpload.fileSize,
          createdAt: newUpload.createdAt,
        },
      });
    } catch (parseError) {
      // Clean up uploaded file if parsing fails
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      console.error('Parsing error:', parseError);
      res.status(400).json({ success: false, message: `Failed to parse Excel file: ${parseError.message}` });
    }
  });
};

/**
 * @desc    Get user's uploaded files history
 * @route   GET /api/files/my-uploads
 * @access  Private
 */
const getMyUploads = async (req, res) => {
  try {
    const uploads = await Upload.find({ userId: req.user._id })
      .select('-parsedData -fileUrl') // Exclude heavy data for list view
      .sort({ createdAt: -1 });

    res.json({ success: true, count: uploads.length, uploads });
  } catch (error) {
    console.error('Fetch history error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get single upload data (including sheet data)
 * @route   GET /api/files/:id
 * @access  Private
 */
const getUploadById = async (req, res) => {
  try {
    const uploadItem = await Upload.findById(req.params.id);

    if (!uploadItem) {
      return res.status(404).json({ success: false, message: 'Upload not found' });
    }

    // Check ownership (admins can read all files)
    if (uploadItem.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to access this file' });
    }

    res.json({ success: true, upload: uploadItem });
  } catch (error) {
    console.error('Fetch file error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Delete upload & linked analyses
 * @route   DELETE /api/files/:id
 * @access  Private
 */
const deleteUpload = async (req, res) => {
  try {
    const uploadItem = await Upload.findById(req.params.id);

    if (!uploadItem) {
      return res.status(404).json({ success: false, message: 'Upload not found' });
    }

    // Check ownership
    if (uploadItem.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this file' });
    }

    // Delete actual file from uploads dir
    if (fs.existsSync(uploadItem.fileUrl)) {
      try {
        fs.unlinkSync(uploadItem.fileUrl);
      } catch (fErr) {
        console.error('File unlink error:', fErr);
      }
    }

    // Delete the upload DB entry
    await uploadItem.deleteOne();

    // Delete all linked analyses
    await Analysis.deleteMany({ uploadId: req.params.id });

    res.json({ success: true, message: 'File and associated analyses deleted successfully' });
  } catch (error) {
    console.error('Delete upload error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  uploadFile,
  getMyUploads,
  getUploadById,
  deleteUpload,
};

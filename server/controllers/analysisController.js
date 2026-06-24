const Analysis = require('../models/Analysis');
const Upload = require('../models/Upload');

/**
 * @desc    Save new analysis mapping config
 * @route   POST /api/analysis/save
 * @access  Private
 */
const saveAnalysis = async (req, res) => {
  try {
    const { uploadId, xAxis, yAxis, chartType, title, insights } = req.body;

    if (!uploadId || !xAxis || !yAxis || !chartType) {
      return res.status(400).json({
        success: false,
        message: 'Please provide uploadId, xAxis, yAxis, and chartType',
      });
    }

    // Verify upload exists and user has access
    const uploadItem = await Upload.findById(uploadId);
    if (!uploadItem) {
      return res.status(404).json({ success: false, message: 'Upload reference file not found' });
    }

    if (uploadItem.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to analyze this file' });
    }

    const newAnalysis = await Analysis.create({
      userId: req.user._id,
      uploadId,
      fileName: uploadItem.fileName,
      chartType,
      xAxis,
      yAxis,
      title: title || `${uploadItem.fileName} Analysis`,
      insights: insights || '',
    });

    res.status(201).json({
      success: true,
      message: 'Analysis configuration saved successfully',
      analysis: newAnalysis,
    });
  } catch (error) {
    console.error('Save analysis error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get user's saved analysis reports
 * @route   GET /api/analysis/history
 * @access  Private
 */
const getAnalysisHistory = async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.user._id })
      .populate('uploadId', 'fileName rowCount columns')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: analyses.length, analyses });
  } catch (error) {
    console.error('Fetch analysis history error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get details of a single analysis (populated with file data)
 * @route   GET /api/analysis/:id
 * @access  Private
 */
const getAnalysisById = async (req, res) => {
  try {
    const analysis = await Analysis.findById(req.params.id)
      .populate('uploadId');

    if (!analysis) {
      return res.status(404).json({ success: false, message: 'Analysis not found' });
    }

    // Access check
    if (analysis.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to access this analysis' });
    }

    res.json({ success: true, analysis });
  } catch (error) {
    console.error('Fetch analysis details error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Delete analysis
 * @route   DELETE /api/analysis/:id
 * @access  Private
 */
const deleteAnalysis = async (req, res) => {
  try {
    const analysis = await Analysis.findById(req.params.id);

    if (!analysis) {
      return res.status(404).json({ success: false, message: 'Analysis report not found' });
    }

    // Access check
    if (analysis.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this analysis' });
    }

    await analysis.deleteOne();
    res.json({ success: true, message: 'Analysis report deleted successfully' });
  } catch (error) {
    console.error('Delete analysis error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  saveAnalysis,
  getAnalysisHistory,
  getAnalysisById,
  deleteAnalysis,
};

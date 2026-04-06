const { catchAsyncErrors } = require('../middleware/errorMiddleware');

/**
 * Upload file/image
 * POST /api/upload
 */
const uploadFile = catchAsyncErrors(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded'
    });
  }

  try {
    const fileType = req.file.mimetype.startsWith('image') ? 'image' : 'file';
    const fileUrl = `/uploads/${req.file.filename}`;

    console.log(`✅ File uploaded: ${req.file.filename} (${fileType})`);

    res.status(200).json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        fileUrl: fileUrl,
        fileType: fileType,
        size: req.file.size,
        mimetype: req.file.mimetype
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading file'
    });
  }
});

module.exports = {
  uploadFile
};

const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { uploadFile } = require('../controllers/uploadController');
const { verifyToken } = require('../middleware/authMiddleware');

/**
 * Upload Routes
 * 
 * POST /api/upload - Upload file (image/document)
 */

// Upload file (protected route)
router.post('/', verifyToken, upload.single('file'), uploadFile);

module.exports = router;

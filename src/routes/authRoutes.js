const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getProfile,
  logout
} = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

/**
 * Authentication Routes
 * 
 * POST   /api/auth/register  - Register new user
 * POST   /api/auth/login     - Login user
 * POST   /api/auth/logout    - Logout user (protected)
 * GET    /api/auth/me        - Get current user (protected)
 */

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes (require JWT token)
router.post('/logout', verifyToken, logout);
router.get('/me', verifyToken, getProfile);

module.exports = router;

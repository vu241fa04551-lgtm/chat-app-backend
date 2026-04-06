const express = require('express');
const router = express.Router();
const { createOrLoginUser, getAllUsers, getUserById } = require('../controllers/userController');
const { validateFields } = require('../middleware/errorMiddleware');

/**
 * User Routes
 * 
 * POST   /api/users              - Create or login user
 * GET    /api/users              - Get all users
 * GET    /api/users/:id          - Get specific user
 */

// Create or login user
router.post('/', validateFields(['username']), createOrLoginUser);

// Get all users
router.get('/', getAllUsers);

// Get specific user
router.get('/:id', getUserById);

module.exports = router;

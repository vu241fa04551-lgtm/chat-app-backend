const express = require('express');
const router = express.Router();
const {
  sendMessage,
  updateMessageStatus,
  getChatHistory,
  getUserMessages,
} = require('../controllers/messageController');
const { validateFields } = require('../middleware/errorMiddleware');

/**
 * Message Routes
 * 
 * POST   /api/messages                      - Send a message
 * PUT    /api/messages/:messageId/status    - Update message status (delivered/seen/read)
 * GET    /api/messages/user/:userId         - Get all messages for a user
 * GET    /api/messages/:user1/:user2        - Get chat history between two users
 */

// Send a message (supports both 'message' and 'text' field names)
router.post('/', (req, res, next) => {
  // Check if either 'message' or 'text' field exists
  const { senderId, receiverId, message, text } = req.body;
  if (!senderId || !receiverId || (!message && !text)) {
    return res.status(400).json({
      success: false,
      message: 'senderId, receiverId, and message (or text) are required',
    });
  }
  next();
}, sendMessage);

// Update message status (must be before /:user1/:user2 to avoid conflicts)
router.put('/:messageId/status', updateMessageStatus);

// Get all messages for a user (must be before /:user1/:user2 to avoid conflicts)
router.get('/user/:userId', getUserMessages);

// Get chat history between two users
router.get('/:user1/:user2', getChatHistory);

module.exports = router;

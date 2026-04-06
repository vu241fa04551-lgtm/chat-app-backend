const express = require('express');
const router = express.Router();
const {
  registerFCMToken,
  unregisterFCMToken,
  sendUserNotification,
  sendMessagePushNotification,
  sendTestNotification,
} = require('../controllers/notificationController');

/**
 * Notification Routes
 * 
 * PUT    /api/notifications/register      - Register FCM token for user
 * DELETE /api/notifications/unregister    - Unregister FCM token
 * POST   /api/notifications/send          - Send notification to user
 * POST   /api/notifications/message       - Send message notification
 * POST   /api/notifications/test          - Send test notification
 */

// Register FCM token
router.put('/register', registerFCMToken);

// Unregister FCM token
router.delete('/unregister', unregisterFCMToken);

// Send notification to user
router.post('/send', sendUserNotification);

// Send message notification (called when user receives message while offline)
router.post('/message', sendMessagePushNotification);

// Send test notification
router.post('/test', sendTestNotification);

module.exports = router;
/**
 * Notification Controller
 * 
 * Handles notification endpoints:
 * - Register device FCM token
 * - Send notification to user
 * - Send notification to multiple users
 * - Test notification
 */

const { db } = require('../config/firebase');
const { catchAsyncErrors } = require('../middleware/errorMiddleware');
const {
  sendNotification,
  sendMessageNotification,
  sendCallNotification,
} = require('../utils/fcm');

/**
 * Register FCM Token for a user
 * PUT /api/notifications/register
 * 
 * Body: { userId, fcmToken }
 */
const registerFCMToken = catchAsyncErrors(async (req, res) => {
  const { userId, fcmToken } = req.body;

  if (!userId || !fcmToken) {
    return res.status(400).json({
      success: false,
      message: 'userId and fcmToken are required',
    });
  }

  try {
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Add FCM token to user document (allow multiple tokens)
    const userData = userDoc.data();
    const fcmTokens = userData.fcmTokens || [];

    // Only add if not already present
    if (!fcmTokens.includes(fcmToken)) {
      fcmTokens.push(fcmToken);

      await userRef.update({
        fcmTokens: fcmTokens,
        updatedAt: new Date().toISOString(),
      });

      console.log(`✅ FCM token registered for user ${userData.username}`);
    }

    res.status(200).json({
      success: true,
      message: 'FCM token registered successfully',
      data: {
        userId,
        tokenCount: fcmTokens.length,
      },
    });
  } catch (error) {
    console.error('❌ Error registering FCM token:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error registering FCM token',
    });
  }
});

/**
 * Unregister FCM Token for a user
 * DELETE /api/notifications/unregister
 * 
 * Body: { userId, fcmToken }
 */
const unregisterFCMToken = catchAsyncErrors(async (req, res) => {
  const { userId, fcmToken } = req.body;

  if (!userId || !fcmToken) {
    return res.status(400).json({
      success: false,
      message: 'userId and fcmToken are required',
    });
  }

  try {
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const userData = userDoc.data();
    const fcmTokens = userData.fcmTokens || [];

    // Remove the token
    const updatedTokens = fcmTokens.filter((token) => token !== fcmToken);

    await userRef.update({
      fcmTokens: updatedTokens,
      updatedAt: new Date().toISOString(),
    });

    console.log(`✅ FCM token removed for user ${userData.username}`);

    res.status(200).json({
      success: true,
      message: 'FCM token unregistered successfully',
      data: {
        userId,
        tokenCount: updatedTokens.length,
      },
    });
  } catch (error) {
    console.error('❌ Error unregistering FCM token:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error unregistering FCM token',
    });
  }
});

/**
 * Send notification to a user
 * POST /api/notifications/send
 * 
 * Body: {
 *   receiverId: "user_id",
 *   title: "Notification title",
 *   body: "Notification message"
 * }
 */
const sendUserNotification = catchAsyncErrors(async (req, res) => {
  const { receiverId, title, body, link } = req.body;

  if (!receiverId || !title || !body) {
    return res.status(400).json({
      success: false,
      message: 'receiverId, title, and body are required',
    });
  }

  try {
    const userDoc = await db.collection('users').doc(receiverId).get();

    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const userData = userDoc.data();
    const fcmTokens = userData.fcmTokens || [];

    if (fcmTokens.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'User has no registered FCM tokens',
      });
    }

    // Send to all registered tokens
    const results = await Promise.all(
      fcmTokens.map((token) =>
        sendNotification(
          token,
          { title, body, link },
          { receiverId, timestamp: new Date().toISOString() }
        )
      )
    );

    console.log(`✅ Sent notification to user ${userData.username}`);

    res.status(200).json({
      success: true,
      message: 'Notification sent successfully',
      data: {
        receiverId,
        tokensSent: fcmTokens.length,
      },
    });
  } catch (error) {
    console.error('❌ Error sending notification:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error sending notification',
    });
  }
});

/**
 * Send message notification (when user receives a message and is offline)
 * POST /api/notifications/message
 * 
 * Body: {
 *   receiverId: "user_id",
 *   senderId: "sender_id",
 *   senderName: "John",
 *   messageText: "Hello there!",
 *   messageId: "msg_123"
 * }
 */
const sendMessagePushNotification = catchAsyncErrors(async (req, res) => {
  const { receiverId, senderId, senderName, messageText, messageId } = req.body;

  if (!receiverId || !senderName || !messageText) {
    return res.status(400).json({
      success: false,
      message: 'receiverId, senderName, and messageText are required',
    });
  }

  try {
    const userDoc = await db.collection('users').doc(receiverId).get();

    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const userData = userDoc.data();
    const fcmTokens = userData.fcmTokens || [];

    if (fcmTokens.length === 0) {
      // User is online or has no tokens, skip notification
      return res.status(200).json({
        success: true,
        message: 'User has no FCM tokens (likely online)',
        data: { receiverId, tokensSent: 0 },
      });
    }

    // Send message notifications to all tokens
    const results = await Promise.all(
      fcmTokens.map((token) =>
        sendMessageNotification(token, {
          senderName,
          messageText,
          messageId,
        })
      )
    );

    console.log(`✅ Message notification sent to ${userData.username}`);

    res.status(200).json({
      success: true,
      message: 'Message notification sent',
      data: {
        receiverId,
        tokensSent: fcmTokens.length,
      },
    });
  } catch (error) {
    console.error('❌ Error sending message notification:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error sending notification',
    });
  }
});

/**
 * Send test notification to current user
 * POST /api/notifications/test
 * 
 * Body: { userId }
 */
const sendTestNotification = catchAsyncErrors(async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({
      success: false,
      message: 'userId is required',
    });
  }

  try {
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const userData = userDoc.data();
    const fcmTokens = userData.fcmTokens || [];

    if (fcmTokens.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No FCM tokens registered',
      });
    }

    // Send test notification
    const results = await Promise.all(
      fcmTokens.map((token) =>
        sendNotification(
          token,
          {
            title: '🧪 Test Notification',
            body: `Hello ${userData.username}! Notifications are working.`,
          },
          {
            type: 'test',
            timestamp: new Date().toISOString(),
          }
        )
      )
    );

    console.log(`✅ Test notification sent to ${userData.username}`);

    res.status(200).json({
      success: true,
      message: 'Test notification sent',
      data: {
        userId,
        tokensSent: fcmTokens.length,
      },
    });
  } catch (error) {
    console.error('❌ Error sending test notification:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error sending test notification',
    });
  }
});

module.exports = {
  registerFCMToken,
  unregisterFCMToken,
  sendUserNotification,
  sendMessagePushNotification,
  sendTestNotification,
};
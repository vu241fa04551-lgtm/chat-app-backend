/**
 * Firebase Cloud Messaging (FCM) Utilities
 * 
 * Handles sending push notifications via Firebase Cloud Messaging
 * Supports:
 * - Notification sending to single device
 * - Batch notifications
 * - Custom data payloads
 */

const admin = require('firebase-admin');

/**
 * Initialize Firebase Admin (if not already initialized)
 */
const getFirebaseAdmin = () => {
  if (!admin.apps.length) {
    // Try to initialize with service account key
    try {
      const serviceAccount = require('../../serviceAccountKey.json');
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    } catch (error) {
      console.warn('⚠️  Firebase Admin not fully initialized - notifications may not work');
      console.warn('   Ensure serviceAccountKey.json is in the project root');
    }
  }
  return admin;
};

/**
 * Send a notification to a single device
 * 
 * @param {string} deviceToken - FCM token of the device
 * @param {object} notification - { title, body }
 * @param {object} data - Custom data payload (optional)
 * @returns {Promise<string>} - Message ID on success
 */
const sendNotification = async (deviceToken, notification, data = {}) => {
  try {
    if (!deviceToken) {
      console.warn('⚠️  No device token provided for notification');
      return null;
    }

    const admin = getFirebaseAdmin();

    const message = {
      notification: {
        title: notification.title || 'Chat App',
        body: notification.body || '',
      },
      data: {
        ...data,
        timestamp: new Date().toISOString(),
      },
      token: deviceToken,
      webpush: {
        fcmOptions: {
          link: notification.link || '/',
        },
        notification: {
          title: notification.title,
          body: notification.body,
          icon: '/icon-192x192.png',
          badge: '/badge-72x72.png',
          click_action: notification.link || '/',
        },
      },
    };

    const response = await admin.messaging().send(message);
    console.log(`✅ Notification sent: ${response}`);
    return response;
  } catch (error) {
    console.error('❌ Error sending notification:', error.message);
    return null;
  }
};

/**
 * Send a message notification (when user receives a new message)
 * 
 * @param {string} deviceToken - FCM token
 * @param {object} messageData - { senderName, messageText, messageId }
 */
const sendMessageNotification = async (deviceToken, messageData) => {
  const { senderName, messageText, messageId } = messageData;

  const notification = {
    title: senderName || 'New Message',
    body: messageText?.substring(0, 100) || 'You have a new message',
    link: `/chat/${messageId}`,
  };

  const data = {
    type: 'message',
    messageId,
    senderName,
  };

  return sendNotification(deviceToken, notification, data);
};

/**
 * Send a call notification
 * 
 * @param {string} deviceToken - FCM token
 * @param {object} callData - { callerName, callId, callType }
 */
const sendCallNotification = async (deviceToken, callData) => {
  const { callerName, callId, callType = 'audio' } = callData;

  const notification = {
    title: `Incoming ${callType} call`,
    body: `${callerName} is calling...`,
    link: `/call/${callId}`,
  };

  const data = {
    type: 'call',
    callId,
    callerName,
    callType,
  };

  return sendNotification(deviceToken, notification, data);
};

/**
 * Send a typing notification
 * 
 * @param {string} deviceToken - FCM token
 * @param {string} senderName - Name of user typing
 */
const sendTypingNotification = async (deviceToken, senderName) => {
  const notification = {
    title: 'Typing...',
    body: `${senderName} is typing`,
  };

  const data = {
    type: 'typing',
    senderName,
  };

  return sendNotification(deviceToken, notification, data);
};

/**
 * Subscribe token to a topic
 * Useful for group notifications
 * 
 * @param {string} deviceToken - FCM token
 * @param {string} topic - Topic name (e.g., 'broadcast', 'chat-group-123')
 */
const subscribeToTopic = async (deviceToken, topic) => {
  try {
    const admin = getFirebaseAdmin();
    const response = await admin.messaging().subscribeToTopic(deviceToken, topic);
    console.log(`✅ Subscribed to topic "${topic}": ${response}`);
    return response;
  } catch (error) {
    console.error('❌ Error subscribing to topic:', error.message);
    return null;
  }
};

/**
 * Unsubscribe token from a topic
 * 
 * @param {string} deviceToken - FCM token
 * @param {string} topic - Topic name
 */
const unsubscribeFromTopic = async (deviceToken, topic) => {
  try {
    const admin = getFirebaseAdmin();
    const response = await admin.messaging().unsubscribeFromTopic(deviceToken, topic);
    console.log(`✅ Unsubscribed from topic "${topic}"`);
    return response;
  } catch (error) {
    console.error('❌ Error unsubscribing from topic:', error.message);
    return null;
  }
};

/**
 * Send notification to all subscribed users of a topic
 * 
 * @param {string} topic - Topic name
 * @param {object} notification - { title, body }
 * @param {object} data - Custom data
 */
const sendToTopic = async (topic, notification, data = {}) => {
  try {
    const admin = getFirebaseAdmin();

    const message = {
      notification: {
        title: notification.title,
        body: notification.body,
      },
      data: {
        ...data,
        timestamp: new Date().toISOString(),
      },
      topic,
      webpush: {
        fcmOptions: {
          link: notification.link || '/',
        },
      },
    };

    const response = await admin.messaging().send(message);
    console.log(`✅ Sent to topic "${topic}": ${response}`);
    return response;
  } catch (error) {
    console.error('❌ Error sending to topic:', error.message);
    return null;
  }
};

module.exports = {
  sendNotification,
  sendMessageNotification,
  sendCallNotification,
  sendTypingNotification,
  subscribeToTopic,
  unsubscribeFromTopic,
  sendToTopic,
};
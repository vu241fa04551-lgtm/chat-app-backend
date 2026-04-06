const { db } = require('../config/firebase');
const { catchAsyncErrors } = require('../middleware/errorMiddleware');
const { encryptMessage, decryptMessage } = require('../utils/encryption');

/**
 * Store for tracking messages by clientMessageId to prevent duplicates
 * In production, this should be stored in Redis or database
 * Format: { senderId-clientMessageId: { messageId, timestamp } }
 */
const messageCache = {};

/**
 * Send a message with duplicate prevention
 * POST /api/messages
 * 
 * Request body:
 * {
 *   "senderId": "user_id_1",
 *   "receiverId": "user_id_2",
 *   "message": "Hello!",
 *   "clientMessageId": "unique-client-id-123",  // For deduplication
 *   "fileUrl": "https://...",      // Optional
 *   "type": "text|image|file"      // Optional, defaults to 'text'
 * }
 * 
 * Response: Message object with status
 */
const sendMessage = catchAsyncErrors(async (req, res) => {
  // Support both 'message' (backend) and 'text' (frontend) field names
  const { senderId, receiverId, message, text, fileUrl, type = 'text', clientMessageId } = req.body;
  const msgContent = message || text;

  // Validate required fields
  if (!senderId || !receiverId || (!msgContent && !fileUrl)) {
    return res.status(400).json({
      success: false,
      message: 'senderId, receiverId, and message (or fileUrl) are required',
    });
  }

  if (senderId === receiverId) {
    return res.status(400).json({
      success: false,
      message: 'Cannot send message to yourself',
    });
  }

  try {
    // Duplicate prevention: Check if message was already sent
    if (clientMessageId) {
      const cacheKey = `${senderId}-${clientMessageId}`;
      if (messageCache[cacheKey]) {
        console.log(`⚠️  Duplicate message prevented: ${cacheKey}`);
        return res.status(200).json({
          success: true,
          message: 'Message sent successfully',
          isDuplicate: true,
          data: {
            _id: messageCache[cacheKey].messageId,
            sender: {
              _id: senderId,
            },
            status: 'duplicate-prevented',
          },
        });
      }
    }

    // Verify both users exist
    const [senderDoc, receiverDoc] = await Promise.all([
      db.collection('users').doc(senderId).get(),
      db.collection('users').doc(receiverId).get(),
    ]);

    if (!senderDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Sender not found',
      });
    }

    if (!receiverDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Receiver not found',
      });
    }

    const senderData = senderDoc.data();
    const receiverData = receiverDoc.data();

    // Encrypt the message if it's text
    let encryptedMessage = msgContent ? encryptMessage(msgContent.trim()) : null;

    const now = new Date();
    const messageData = {
      sender: senderId,
      receiver: receiverId,
      message: encryptedMessage,
      type: type, // 'text', 'image', 'file'
      fileUrl: fileUrl || null,
      status: 'delivered',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      clientMessageId: clientMessageId || null,
    };

    // Create and save message
    const messageRef = await db.collection('messages').add(messageData);

    console.log(`✅ Message saved: ${senderData.username} to ${receiverData.username} (${type})`);

    // Cache the message ID for deduplication
    if (clientMessageId) {
      const cacheKey = `${senderId}-${clientMessageId}`;
      messageCache[cacheKey] = {
        messageId: messageRef.id,
        timestamp: now.getTime(),
      };
      // Clean up old cache entries after 1 hour
      setTimeout(() => {
        delete messageCache[cacheKey];
      }, 3600000);
    }

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: {
        _id: messageRef.id,
        sender: {
          _id: senderId,
          username: senderData.username,
        },
        receiver: {
          _id: receiverId,
          username: receiverData.username,
        },
        text: msgContent?.trim(),
        type: type,
        fileUrl: fileUrl,
        status: 'delivered',
        createdAt: now.toISOString(),
        clientMessageId: clientMessageId,
      },
    });
  } catch (error) {
    console.error('❌ Error sending message:', error.message);
    if (error.message.includes('decrypt') || error.message.includes('encrypt')) {
      return res.status(500).json({
        success: false,
        message: 'Error processing message encryption',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Error sending message',
    });
  }
});

/**
 * Update message status
 * PUT /api/messages/:messageId/status
 * 
 * Body: { status: "delivered" | "seen" | "read" }
 */
const updateMessageStatus = catchAsyncErrors(async (req, res) => {
  const { messageId } = req.params;
  const { status, userId } = req.body;

  if (!status || !['delivered', 'seen', 'read'].includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid status. Must be "delivered", "seen", or "read"',
    });
  }

  try {
    const messageRef = db.collection('messages').doc(messageId);
    const messageDoc = await messageRef.get();

    if (!messageDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    const messageData = messageDoc.data();

    // Only receiver can update message status
    if (userId && messageData.receiver !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only receiver can update message status',
      });
    }

    const now = new Date().toISOString();
    
    // Update the message with status and timestamp
    const updateData = {
      status: status,
      updatedAt: now,
    };

    if (status === 'seen' || status === 'read') {
      updateData.seenAt = now;
    } else if (status === 'delivered') {
      updateData.deliveredAt = now;
    }

    await messageRef.update(updateData);

    console.log(`✅ Message ${messageId} marked as ${status}`);

    res.status(200).json({
      success: true,
      message: `Message marked as ${status}`,
      data: {
        _id: messageId,
        status: status,
        updatedAt: now,
      },
    });
  } catch (error) {
    console.error('❌ Error updating message status:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error updating message status',
    });
  }
});

/**
 * Get chat history between two users with pagination
 * GET /api/messages/:user1/:user2?limit=50&lastTimestamp=2024-01-15T10:30:00Z
 * 
 * Response: Array of messages between the two users (most recent first)
 */
const getChatHistory = catchAsyncErrors(async (req, res) => {
  const { user1, user2 } = req.params;
  const limit = Math.min(parseInt(req.query.limit) || 50, 100); // Max 100
  const lastTimestamp = req.query.lastTimestamp;

  try {
    // Verify both users exist
    const [userOneDoc, userTwoDoc] = await Promise.all([
      db.collection('users').doc(user1).get(),
      db.collection('users').doc(user2).get(),
    ]);

    if (!userOneDoc.exists) {
      return res.status(404).json({
        success: false,
        message: `User ${user1} not found`,
      });
    }

    if (!userTwoDoc.exists) {
      return res.status(404).json({
        success: false,
        message: `User ${user2} not found`,
      });
    }

    const userOneData = userOneDoc.data();
    const userTwoData = userTwoDoc.data();

    // Find all messages between the two users (both directions)
    let query1 = db.collection('messages')
      .where('sender', '==', user1)
      .where('receiver', '==', user2);
    
    let query2 = db.collection('messages')
      .where('sender', '==', user2)
      .where('receiver', '==', user1);

    // Apply lastTimestamp filter if provided (for pagination)
    if (lastTimestamp) {
      const lastDate = new Date(lastTimestamp);
      query1 = query1.where('createdAt', '<', lastDate.toISOString());
      query2 = query2.where('createdAt', '<', lastDate.toISOString());
    }

    const [messagesSnapshot, reverseMessagesSnapshot] = await Promise.all([
      query1.orderBy('createdAt', 'desc').limit(limit).get(),
      query2.orderBy('createdAt', 'desc').limit(limit).get(),
    ]);

    // Combine messages from both directions
    const messages = [];
    messagesSnapshot.forEach((doc) => {
      messages.push({
        _id: doc.id,
        ...doc.data(),
      });
    });
    reverseMessagesSnapshot.forEach((doc) => {
      messages.push({
        _id: doc.id,
        ...doc.data(),
      });
    });

    // Sort by createdAt (newest first)
    messages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // Take first 'limit' items
    messages.splice(limit);

    // Decrypt all messages
    const decryptedMessages = messages.map((msg) => ({
      _id: msg._id,
      sender: {
        _id: msg.sender,
        username: msg.sender === user1 ? userOneData.username : userTwoData.username,
        avatar: msg.sender === user1 ? userOneData.avatar : userTwoData.avatar,
      },
      receiver: {
        _id: msg.receiver,
        username: msg.receiver === user1 ? userOneData.username : userTwoData.username,
        avatar: msg.receiver === user1 ? userOneData.avatar : userTwoData.avatar,
      },
      text: msg.message ? decryptMessage(msg.message) : null,
      type: msg.type || 'text',
      fileUrl: msg.fileUrl || null,
      status: msg.status || 'delivered',
      createdAt: msg.createdAt,
      deliveredAt: msg.deliveredAt,
      seenAt: msg.seenAt,
    }));

    console.log(`✅ Retrieved ${messages.length} messages between ${userOneData.username} and ${userTwoData.username}`);

    res.status(200).json({
      success: true,
      message: `Found ${messages.length} messages`,
      count: messages.length,
      hasMore: messages.length === limit,
      lastTimestamp: messages.length > 0 ? messages[messages.length - 1].createdAt : null,
      user1: {
        _id: userOneDoc.id,
        username: userOneData.username,
      },
      user2: {
        _id: userTwoDoc.id,
        username: userTwoData.username,
      },
      messages: decryptedMessages,
    });
  } catch (error) {
    console.error('❌ Error retrieving chat history:', error.message);
    if (error.message.includes('decrypt')) {
      return res.status(500).json({
        success: false,
        message: 'Error decrypting messages',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Error retrieving chat history',
    });
  }
});

/**
 * Get all messages for a specific user (both sent and received)
 * GET /api/messages/user/:userId
 */
const getUserMessages = catchAsyncErrors(async (req, res) => {
  const { userId } = req.params;

  try {
    const userDoc = await db.collection('users').doc(userId).get();
    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const userData = userDoc.data();

    // Get all messages sent by the user
    const sentSnapshot = await db.collection('messages')
      .where('sender', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    // Get all messages received by the user
    const receivedSnapshot = await db.collection('messages')
      .where('receiver', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    // Combine messages
    const messages = [];
    sentSnapshot.forEach((doc) => {
      messages.push({
        _id: doc.id,
        ...doc.data(),
      });
    });
    receivedSnapshot.forEach((doc) => {
      messages.push({
        _id: doc.id,
        ...doc.data(),
      });
    });

    // Sort by createdAt descending
    messages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Decrypt all messages and get user info for senders/receivers
    const decryptedMessages = [];
    for (const msg of messages) {
      try {
        const otherUserId = msg.sender === userId ? msg.receiver : msg.sender;
        const otherUserDoc = await db.collection('users').doc(otherUserId).get();
        const otherUserData = otherUserDoc.exists ? otherUserDoc.data() : { username: 'Unknown' };

        decryptedMessages.push({
          _id: msg._id,
          sender: {
            _id: msg.sender,
            username: msg.sender === userId ? userData.username : otherUserData.username,
          },
          receiver: {
            _id: msg.receiver,
            username: msg.receiver === userId ? userData.username : otherUserData.username,
          },
          message: decryptMessage(msg.message),
          createdAt: msg.createdAt,
        });
      } catch (error) {
        console.error('❌ Error processing message:', error.message);
      }
    }

    console.log(`✅ Retrieved ${messages.length} messages for user ${userData.username}`);

    res.status(200).json({
      success: true,
      message: `Found ${messages.length} messages`,
      count: messages.length,
      user: {
        _id: userDoc.id,
        username: userData.username,
      },
      messages: decryptedMessages,
    });
  } catch (error) {
    console.error('❌ Error retrieving user messages:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error retrieving messages',
    });
  }
});

module.exports = {
  sendMessage,
  updateMessageStatus,
  getChatHistory,
  getUserMessages,
};

/**
 * Socket.IO Event Handlers for Real-time Chat
 * 
 * This module handles:
 * - User connections and disconnections
 * - Tracking online users
 * - Real-time message delivery
 * - User status updates
 */

const { db } = require('../config/firebase');
const { sendMessageNotification, sendCallNotification } = require('../utils/fcm');

// Store online users: { socketId: { userId, username } }
const onlineUsers = {};

// Store active calls: { callId: { callerId, receiverId, status } }
const activeCalls = {};

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`🟢 User connected: ${socket.id}`);

    /**
     * User Join Event - Track user online status
     */
    socket.on('userJoin', (userData) => {
      onlineUsers[socket.id] = {
        socketId: socket.id,
        userId: userData.userId || userData._id,
        username: userData.username,
        avatar: userData.avatar || ''
      };

      console.log(`✅ User joined: ${userData.username} (${socket.id})`);
      console.log(`   Online users: ${Object.keys(onlineUsers).length}`);

      // Notify all clients about user coming online
      io.emit('userOnline', {
        userId: userData.userId || userData._id,
        username: userData.username,
        avatar: userData.avatar || '',
        onlineCount: Object.keys(onlineUsers).length,
      });
    });

    /**
     * Register FCM Token for Push Notifications
     */
    socket.on('registerFCMToken', async (data) => {
      const { userId, fcmToken } = data;

      if (!userId || !fcmToken) {
        console.warn('⚠️  Missing userId or fcmToken');
        return;
      }

      try {
        const userRef = db.collection('users').doc(userId);
        const userDoc = await userRef.get();

        if (!userDoc.exists) {
          console.warn(`⚠️  User ${userId} not found for FCM token`);
          return;
        }

        const userData = userDoc.data();
        const fcmTokens = userData.fcmTokens || [];

        if (!fcmTokens.includes(fcmToken)) {
          fcmTokens.push(fcmToken);
          await userRef.update({
            fcmTokens: fcmTokens,
            updatedAt: new Date().toISOString(),
          });
          console.log(`✅ FCM token registered for ${userData.username}`);
        }
      } catch (error) {
        console.error('❌ Error registering FCM token:', error.message);
      }
    });

    /**
     * Send Message Event with media support
     */
    socket.on('sendMessage', (data) => {
      const { senderId, receiverId, text, message, fileUrl, type = 'text', timestamp } = data;
      const msgContent = text || message;

      if (!msgContent && !fileUrl) {
        console.warn('⚠️  Empty message received');
        return;
      }

      console.log(`💬 Message received: ${senderId} to ${receiverId} (${type})`);

      // Emit to all connected users
      io.emit('receiveMessage', {
        senderId,
        receiverId,
        text: msgContent,
        fileUrl: fileUrl,
        type: type,
        timestamp: timestamp || new Date().toISOString(),
        deliveredAt: new Date().toISOString(),
        status: 'delivered'
      });
    });

    /**
     * Typing Indicators
     */
    socket.on('userTyping', (data) => {
      const { senderId, receiverId } = data;
      console.log(`⌨️  ${senderId} is typing to ${receiverId}`);

      io.emit('userTyping', {
        senderId,
        receiverId,
      });
    });

    socket.on('userStoppedTyping', (data) => {
      const { senderId, receiverId } = data;
      console.log(`🛑 ${senderId} stopped typing to ${receiverId}`);

      io.emit('userStoppedTyping', {
        senderId,
        receiverId,
      });
    });

    /**
     * ===== WEBRTC CALLING =====
     */

    /**
     * Initiate Call
     */
    socket.on('callUser', (data) => {
      const { callerId, receiverId, callerName, callerAvatar, callType = 'audio' } = data;
      const callId = `${callerId}-${receiverId}-${Date.now()}`;

      console.log(`📞 Call initiated: ${callerId} → ${receiverId} (${callType})`);

      activeCalls[callId] = {
        callId,
        callerId,
        receiverId,
        status: 'ringing',
        callType,
        startTime: new Date().toISOString()
      };

      io.emit('incomingCall', {
        callId,
        callerId,
        callerName,
        callerAvatar,
        receiverId,
        callType,
        timestamp: new Date().toISOString()
      });
    });

    /**
     * Accept Call
     */
    socket.on('acceptCall', (data) => {
      const { callId } = data;

      console.log(`✅ Call accepted: ${callId}`);

      if (activeCalls[callId]) {
        activeCalls[callId].status = 'connected';
      }

      io.emit('callAccepted', {
        callId,
        timestamp: new Date().toISOString()
      });
    });

    /**
     * Reject/Decline Call
     */
    socket.on('rejectCall', (data) => {
      const { callId } = data;

      console.log(`❌ Call rejected: ${callId}`);

      if (activeCalls[callId]) {
        delete activeCalls[callId];
      }

      io.emit('callRejected', {
        callId,
        timestamp: new Date().toISOString()
      });
    });

    /**
     * End Call
     */
    socket.on('endCall', (data) => {
      const { callId } = data;

      console.log(`📴 Call ended: ${callId}`);

      if (activeCalls[callId]) {
        const callDuration = new Date() - new Date(activeCalls[callId].startTime);
        delete activeCalls[callId];
      }

      io.emit('callEnded', {
        callId,
        timestamp: new Date().toISOString()
      });
    });

    /**
     * WebRTC Signaling - Offer
     */
    socket.on('offer', (data) => {
      const { callId, offer, receiverId } = data;

      console.log(`📡 Offer sent: ${callId}`);

      io.emit('offer', {
        callId,
        offer,
        receiverId
      });
    });

    /**
     * WebRTC Signaling - Answer
     */
    socket.on('answer', (data) => {
      const { callId, answer } = data;

      console.log(`📡 Answer sent: ${callId}`);

      io.emit('answer', {
        callId,
        answer
      });
    });

    /**
     * WebRTC ICE Candidates
     */
    socket.on('ice-candidate', (data) => {
      const { callId, candidate, receiverId } = data;

      io.emit('ice-candidate', {
        callId,
        candidate,
        receiverId
      });
    });

    /**
     * Mute/Unmute Audio
     */
    socket.on('toggleAudio', (data) => {
      const { callId, userId, enabled } = data;

      io.emit('audioToggled', {
        callId,
        userId,
        audioEnabled: enabled
      });
    });

    /**
     * Turn Camera On/Off
     */
    socket.on('toggleVideo', (data) => {
      const { callId, userId, enabled } = data;

      io.emit('videoToggled', {
        callId,
        userId,
        videoEnabled: enabled
      });
    });

    /**
     * ===== MESSAGE STATUS =====
     */

    /**
     * Mark Message as Delivered
     */
    socket.on('messageDelivered', (data) => {
      const { messageId, senderId } = data;

      io.emit('messageDelivered', {
        messageId,
        senderId,
        timestamp: new Date().toISOString()
      });
    });

    /**
     * Mark Message as Seen/Read
     */
    socket.on('messageSeen', (data) => {
      const { messageId, senderId } = data;

      io.emit('messageSeen', {
        messageId,
        senderId,
        timestamp: new Date().toISOString()
      });
    });

    /**
     * ===== PRESENCE =====
     */

    /**
     * Get Online Users
     */
    socket.on('getOnlineUsers', () => {
      const onlineUsersList = Object.values(onlineUsers);
      console.log(`📊 Online users requested: ${onlineUsersList.length} users online`);

      socket.emit('onlineUsers', {
        users: onlineUsersList,
        count: onlineUsersList.length,
      });
    });

    /**
     * User Disconnect
     */
    socket.on('disconnect', () => {
      const user = onlineUsers[socket.id];

      if (user) {
        delete onlineUsers[socket.id];
        console.log(`🔴 User disconnected: ${user.username} (${socket.id})`);
        console.log(`   Online users: ${Object.keys(onlineUsers).length}`);

        // Notify all clients about user going offline
        io.emit('userOffline', {
          userId: user.userId,
          username: user.username,
          onlineCount: Object.keys(onlineUsers).length,
          lastSeen: new Date().toISOString()
        });
      } else {
        console.log(`🔴 Socket disconnected: ${socket.id}`);
      }
    });

    /**
     * Error Handler
     */
    socket.on('error', (error) => {
      console.error(`❌ Socket error for ${socket.id}:`, error);
    });
  });

  // Optional: Log active connections periodically
  setInterval(() => {
    const totalConnected = Object.keys(onlineUsers).length;
    const totalCalls = Object.keys(activeCalls).length;
    if (totalConnected > 0) {
      console.log(`[${new Date().toLocaleTimeString()}] Active: ${totalConnected} users, ${totalCalls} calls`);
    }
  }, 30000); // Log every 30 seconds
};

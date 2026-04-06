# Phase 6: Push Notifications with Firebase Cloud Messaging (FCM)

## Overview

Phase 6 implements push notifications using Firebase Cloud Messaging (FCM). Users will receive notifications:
- When they receive a message while offline or in background
- When someone calls them
- Test notifications for verification

## Architecture

### Backend Components

1. **FCM Utilities** (`src/utils/fcm.js`)
   - Send notifications to single device
   - Send batch notifications via topics
   - Notification templates (message, call, typing)

2. **Notification Controller** (`src/controllers/notificationController.js`)
   - Register FCM token
   - Unregister FCM token
   - Send notifications
   - Send test notifications

3. **Notification Routes** (`src/routes/notificationRoutes.js`)
   - `PUT /api/notifications/register` - Register device FCM token
   - `DELETE /api/notifications/unregister` - Remove FCM token
   - `POST /api/notifications/send` - Send notification to user
   - `POST /api/notifications/message` - Send message notification
   - `POST /api/notifications/test` - Send test notification

4. **Service Worker** (`public/sw.js`)
   - Receives push notifications from FCM
   - Displays notifications to user
   - Handles notification clicks
   - Manages notification actions (Open, Close)

### Socket.IO Integration

New Socket.IO event:
- `registerFCMToken` - Register FCM token when user connects

## Setup Instructions

### 1. Firebase Project Setup

Every Firebase project already has Cloud Messaging enabled.

**Get your Server Key:**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to **Settings** → **Service Accounts**
4. The `service_account_key.json` file contains all credentials needed

This file (`serviceAccountKey.json`) should already be in your project root.

### 2. Environment Variables

Update `.env` file:

```env
# FCM Configuration (Firebase Admin SDK uses serviceAccountKey.json)
FCM_SERVER_KEY=<optional-for-legacy-FCM>
```

The backend uses Firebase Admin SDK with `serviceAccountKey.json` for authentication.

### 3. Frontend Setup - Service Worker Registration

Add this to your HTML (in `<head>` section):

```html
<!-- Service Worker for Push Notifications -->
<script>
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => {
        console.log('✅ Service Worker registered:', reg);
        
        // Request notification permission
        if (Notification.permission === 'default') {
          Notification.requestPermission();
        }
      })
      .catch(err => console.error('❌ Service Worker registration failed:', err));
  }

  // Request Notification Permission
  function requestNotificationPermission() {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        console.log('✅ Notifications already permitted');
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            console.log('✅ Notifications permitted by user');
          }
        });
      }
    }
  }

  // Call after user is authenticated
  requestNotificationPermission();
</script>
```

### 4. Frontend Setup - FCM Token Registration

After user logs in, register their FCM token:

```javascript
// Get FCM token and register with backend
async function registerFCMToken(userId) {
  try {
    // Get messaging instance
    const messaging = firebase.messaging();
    
    // Request permission and get token
    const token = await messaging.getToken({
      vapidKey: 'YOUR_VAPID_KEY' // Optional - used for web push
    });

    if (token) {
      // Register with backend via API
      const response = await fetch('/api/notifications/register', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          userId: userId,
          fcmToken: token
        })
      });

      const data = await response.json();
      console.log('✅ FCM token registered:', data);
    }
  } catch (error) {
    console.error('❌ Error registering FCM token:', error);
  }
}

// Also register via Socket.IO
socket.emit('registerFCMToken', {
  userId: currentUser._id,
  fcmToken: fcmToken
});
```

## API Endpoints

### Register FCM Token
```bash
PUT /api/notifications/register
Content-Type: application/json

{
  "userId": "user_id_123",
  "fcmToken": "fE1kWzfzN4w:APA91bHn..."
}

Response: {
  "success": true,
  "message": "FCM token registered successfully",
  "data": {
    "userId": "user_id_123",
    "tokenCount": 2
  }
}
```

### Send Test Notification
```bash
POST /api/notifications/test
Content-Type: application/json

{
  "userId": "user_id_123"
}

Response: {
  "success": true,
  "message": "Test notification sent",
  "data": {
    "userId": "user_id_123",
    "tokensSent": 1
  }
}
```

### Send Message Notification
```bash
POST /api/notifications/message
Content-Type: application/json

{
  "receiverId": "user_456",
  "senderId": "user_123",
  "senderName": "John Doe",
  "messageText": "Hello, how are you?",
  "messageId": "msg_789"
}

Response: {
  "success": true,
  "message": "Message notification sent",
  "data": {
    "receiverId": "user_456",
    "tokensSent": 1
  }
}
```

### Send Custom Notification
```bash
POST /api/notifications/send
Content-Type: application/json

{
  "receiverId": "user_456",
  "title": "Incoming Call",
  "body": "John Doe is calling...",
  "link": "/call/call_id_123"
}

Response: {
  "success": true,
  "message": "Notification sent successfully",
  "data": {
    "receiverId": "user_456",
    "tokensSent": 1
  }
}
```

## Integration Points

### When User Sends Message
```javascript
// If receiver is offline, send FCM notification
socket.emit('sendMessage', {
  senderId: currentUser._id,
  receiverId: recipient._id,
  text: messageText,
  clientMessageId: generateUUID()
});

// Backend should check if receiver is online
// If offline, call: POST /api/notifications/message
```

### When User Receives Call
```javascript
// After calling user initiates call
socket.emit('callUser', {
  callerId: currentUser._id,
  receiverId: recipient._id,
  callerName: currentUser.username,
  callType: 'audio'
});

// Backend should send FCM notification to receiver
// If they don't respond within 30 seconds
```

## Testing

### 1. Test Service Worker Registration
```javascript
// In browser console
navigator.serviceWorker.getRegistrations().then(regs => {
  console.log('Registered Service Workers:', regs);
});
```

### 2. Test Notification Permission
```javascript
// In browser console
console.log('Notification permission:', Notification.permission);
Notification.requestPermission().then(permission => {
  console.log('Updated permission:', permission);
});
```

### 3. Test FCM Token Registration

**Via API:**
```bash
curl -X PUT http://localhost:5000/api/notifications/register \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user_123",
    "fcmToken": "test_token_abc123"
  }'
```

### 4. Test Sending Notification

**Via API:**
```bash
curl -X POST http://localhost:5000/api/notifications/test \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user_123"
  }'
```

### 5. Test in Browser

1. Open app in browser: `http://localhost:5000`
2. Login with a user
3. Check browser console: Should see "Service Worker registered"
4. Check for notification permission prompt
5. Go to Settings → Service Workers in DevTools
6. Verify Service Worker is active

## Important Notes

1. **Multiple Tokens:** A user can have multiple FCM tokens (e.g., mobile app + web browser)
2. **Token Expiry:** FCM tokens are long-lived but can be refreshed
3. **Offline Notifications:** Only users without active socket connection should receive notifications
4. **Service Worker Scope:** Service Worker is registered at `/sw.js`, can handle notifications across the site

## Production Checklist

- [ ] Update FCM_SERVER_KEY in production `.env` if using legacy FCM
- [ ] Ensure `serviceAccountKey.json` is secure and not committed to version control
- [ ] Add error handling for missing FCM tokens
- [ ] Implement token refresh mechanism
- [ ] Test notifications with multiple devices
- [ ] Monitor FCM quota and billing

## Architecture Diagram

```
┌─────────────────────────────────────────┐
│           Client (Browser)              │
├─────────────────────────────────────────┤
│ 1. Service Worker /sw.js (registered)  │
│ 2. FCM Token stored in localStorage    │
│ 3. Socket.IO listener for messages     │
└──────────────┬──────────────────────────┘
               │ registerFCMToken event
               │ or PUT /api/notifications/register
               ↓
┌─────────────────────────────────────────┐
│      Backend (Node.js/Express)          │
├─────────────────────────────────────────┤
│ socket.on('registerFCMToken') ───┐      │
│ POST /api/notifications/register  │      │
│                                   │      │
│                                   ↓      │
│ Store FCM tokens in Firestore    │      │
│ User.fcmTokens = [token1, ...]   │      │
└──────────────┬──────────────────────────┘
               │ When event occurs
               │ (message received, call, etc.)
               ↓
┌─────────────────────────────────────────┐
│    Firebase Cloud Messaging (FCM)       │
├─────────────────────────────────────────┤
│ admin.messaging().send(message)         │
│ Sends to registered FCM tokens          │
└──────────────┬──────────────────────────┘
               │ Push notification
               ↓
┌─────────────────────────────────────────┐
│      Client Service Worker              │
├─────────────────────────────────────────┤
│ self.addEventListener('push', event)   │
│ self.registration.showNotification()    │
└──────────────┬──────────────────────────┘
               │ Show notification
               ↓
         [Notification appears to user]
```

## Next Phase

Phase 7 (Presence Tracking) - Already completed
Phase 8 - Performance Optimization
Phase 9 - UI/UX Upgrade

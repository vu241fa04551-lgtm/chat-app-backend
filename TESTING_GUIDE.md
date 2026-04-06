# 🧪 Testing Guide

Complete guide to testing your Chat App Backend

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Start the Server](#start-the-server)
3. [Test with curl (Command Line)](#test-with-curl)
4. [Test with Postman](#test-with-postman)
5. [Socket.IO Testing](#socketio-testing)

---

## Prerequisites

You need:
- ✅ Node.js installed
- ✅ curl or similar HTTP client (or Postman)
- ✅ Server running (`npm run dev` or `node src/server.js`)
- ✅ MongoDB connection (optional for basic testing)

---

## Start the Server

### In Terminal/PowerShell:

```bash
# Navigate to project
cd chat-app-backend

# Start development server
npm run dev

# OR start with plain node
node src/server.js
```

### Expected Output:
```
╔════════════════════════════════════════╗
║   🚀 CHAT APP BACKEND STARTED! 🚀      ║
╠════════════════════════════════════════╣
║  Server: http://localhost:5000         ║
║  Environment: development              ║
║  Socket.IO: ws://localhost:5000        ║
╚════════════════════════════════════════╝

Available Routes:
  POST   /api/users              - Create/login user
  GET    /api/users              - List all users
  GET    /api/users/:id          - Get specific user
  POST   /api/messages           - Send message
  GET    /api/messages/:u1/:u2   - Get chat history
  GET    /api/messages/user/:id  - Get user messages
```

Keep this terminal open while testing!

---

## Test with curl

Open **another terminal** and run these commands:

### 1. Health Check

```bash
curl http://localhost:5000/
```

Expected Response:
```json
{
  "success": true,
  "message": "✅ Chat App Backend is running!",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "version": "1.0.0"
}
```

### 2. Create User 1 (Alice)

```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"alice\"}"
```

Expected Response:
```json
{
  "success": true,
  "message": "User created successfully",
  "user": {
    "_id": "65a1c2d3e4f5g6h7i8j9k0l1",
    "username": "alice",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Save the `_id`** → We'll call it `USER1_ID`

### 3. Create User 2 (Bob)

```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"bob\"}"
```

Expected Response:
```json
{
  "success": true,
  "message": "User created successfully",
  "user": {
    "_id": "65a1c2d3e4f5g6h7i8j9k0l2",
    "username": "bob",
    "createdAt": "2024-01-15T10:31:00.000Z"
  }
}
```

**Save the `_id`** → We'll call it `USER2_ID`

### 4. Get All Users

```bash
curl http://localhost:5000/api/users
```

Expected Response:
```json
{
  "success": true,
  "message": "Found 2 users",
  "count": 2,
  "users": [
    {
      "_id": "65a1c2d3e4f5g6h7i8j9k0l2",
      "username": "bob",
      "createdAt": "2024-01-15T10:31:00.000Z"
    },
    {
      "_id": "65a1c2d3e4f5g6h7i8j9k0l1",
      "username": "alice",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

### 5. Get Specific User

Replace `USER1_ID` with the actual ID from step 2:

```bash
curl http://localhost:5000/api/users/65a1c2d3e4f5g6h7i8j9k0l1
```

Expected Response:
```json
{
  "success": true,
  "user": {
    "_id": "65a1c2d3e4f5g6h7i8j9k0l1",
    "username": "alice",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### 6. Send Message (Alice → Bob)

Replace `USER1_ID` and `USER2_ID` with actual IDs:

```bash
curl -X POST http://localhost:5000/api/messages \
  -H "Content-Type: application/json" \
  -d "{\"senderId\":\"65a1c2d3e4f5g6h7i8j9k0l1\",\"receiverId\":\"65a1c2d3e4f5g6h7i8j9k0l2\",\"message\":\"Hey Bob! How are you?\"}"
```

Expected Response:
```json
{
  "success": true,
  "message": "Message sent successfully",
  "data": {
    "_id": "65a1d4e5f6g7h8i9j0k1l2m3",
    "sender": {
      "_id": "65a1c2d3e4f5g6h7i8j9k0l1",
      "username": "alice"
    },
    "receiver": {
      "_id": "65a1c2d3e4f5g6h7i8j9k0l2",
      "username": "bob"
    },
    "message": "Hey Bob! How are you?",
    "timestamp": "2024-01-15T12:00:00.000Z"
  }
}
```

### 7. Test Auto-Encryption

Messages are automatically encrypted in the database. You can:

1. Send multiple messages
2. Check server logs reveal only plaintext to sender
3. When retrieved, messages decrypt automatically

### 8. Get Chat History Between Alice & Bob

```bash
curl http://localhost:5000/api/messages/65a1c2d3e4f5g6h7i8j9k0l1/65a1c2d3e4f5g6h7i8j9k0l2
```

Expected Response:
```json
{
  "success": true,
  "message": "Found 1 messages",
  "count": 1,
  "user1": {
    "_id": "65a1c2d3e4f5g6h7i8j9k0l1",
    "username": "alice"
  },
  "user2": {
    "_id": "65a1c2d3e4f5g6h7i8j9k0l2",
    "username": "bob"
  },
  "messages": [
    {
      "_id": "65a1d4e5f6g7h8i9j0k1l2m3",
      "sender": {
        "_id": "65a1c2d3e4f5g6h7i8j9k0l1",
        "username": "alice"
      },
      "receiver": {
        "_id": "65a1c2d3e4f5g6h7i8j9k0l2",
        "username": "bob"
      },
      "message": "Hey Bob! How are you?",
      "timestamp": "2024-01-15T12:00:00.000Z"
    }
  ]
}
```

### 9. Get All Messages for Alice

```bash
curl http://localhost:5000/api/messages/user/65a1c2d3e4f5g6h7i8j9k0l1
```

Expected Response:
```json
{
  "success": true,
  "message": "Found 1 messages",
  "count": 1,
  "user": {
    "_id": "65a1c2d3e4f5g6h7i8j9k0l1",
    "username": "alice"
  },
  "messages": [...]
}
```

---

## Test with Postman

### 1. Import Collection

1. Open **Postman**
2. Click **File** → **Import**
3. Select `POSTMAN_COLLECTION.json` from your project
4. Click **Import**

### 2. Use Requests

The collection includes:
- Create/Login User
- Get All Users
- Get Specific User
- Send Message
- Get Chat History
- Get User Messages

### 3. Use Variables

In Postman:
- `{{baseUrl}}` = `http://localhost:5000`
- `{{senderId}}` = User 1 ID (from Create User)
- `{{receiverId}}` = User 2 ID (from Create User)

---

## Error Testing

### Test Required Field Validation

```bash
# Missing username
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"\"}"
```

Response (400 Bad Request):
```json
{
  "success": false,
  "message": "Missing required fields: username"
}
```

### Test Invalid IDs

```bash
# Invalid user ID
curl http://localhost:5000/api/users/invalid
```

Response (400 Bad Request):
```json
{
  "success": false,
  "statusCode": 400,
  "message": "Invalid _id: invalid"
}
```

### Test Missing User

```bash
# Non-existent user
curl http://localhost:5000/api/users/000000000000000000000000
```

Response (404 Not Found):
```json
{
  "success": false,
  "message": "User not found"
}
```

### Test Duplicate Username

```bash
# Create alice again after creating her once
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"alice\"}"
```

Response (400 Bad Request):
```json
{
  "success": false,
  "message": "Username already exists. Please try a different one."
}
```

### Test 404 Route

```bash
# Non-existent route
curl http://localhost:5000/api/nonexistent
```

Response (404 Not Found):
```json
{
  "success": false,
  "message": "Route /api/nonexistent not found",
  "availableRoutes": { ... }
}
```

---

## Socket.IO Testing

### Using Socket.IO Client Library

#### JavaScript Example (Node.js):

```bash
npm install socket.io-client
```

**test-socket.js:**
```javascript
const io = require('socket.io-client');

const socket = io('http://localhost:5000');

// Connect
socket.on('connect', () => {
  console.log('Connected!');
  
  // Emit user join
  socket.emit('userJoin', '65a1c2d3e4f5...');
});

// Listen for users online
socket.on('userOnline', (data) => {
  console.log('User online:', data);
});

// Listen for messages
socket.on('receiveMessage', (data) => {
  console.log('Message received:', data);
});

// Send a message
socket.emit('sendMessage', {
  senderId: '65a1c2d3e4f5...',
  receiverId: '65a1c2d3e4f5...',
  message: 'Hello!'
});

// Disconnect
setTimeout(() => socket.disconnect(), 5000);
```

**Run it:**
```bash
node test-socket.js
```

### Using Browser Console

In any browser, go to `http://localhost:5000` and open DevTools:

```javascript
// Create Socket.IO client
const socket = io();

// Listen for connection
socket.on('connect', () => console.log('Connected!'));

// Emit user join
socket.emit('userJoin', 'your-user-id');

// Listen for online users
socket.on('userOnline', (data) => console.log('Online:', data));

// Send message
socket.emit('sendMessage', {
  senderId: 'user1-id',
  receiverId: 'user2-id',
  message: 'Hello!'
});

// Listen for messages
socket.on('receiveMessage', (data) => console.log('Message:', data));
```

---

## Server Output Examples

### When User Creates Account
```
📥 POST /api/users
✅ New user created: alice (65a1c2d3e4f5g6h7i8j9k0l1)
```

### When User Sends Message
```
📥 POST /api/messages
✅ Message sent from alice to bob
```

### When User Connects Via Socket
```
🟢 User connected: l8Ky-YRFAAAA...
✅ User joined: 65a1c2d3e4f5... (l8Ky-YRFAAAA...)
   Online users: 1
```

### When User Disconnects
```
🔴 User disconnected: 65a1c2d3e4f5... (l8Ky-YRFAAAA...)
   Online users: 0
```

---

## Common Issues & Solutions

### Connection Refused
**Error:** `Error: connect ECONNREFUSED 127.0.0.1:5000`
**Solution:** Server not running. Run `npm run dev` first.

### Invalid JSON
**Error:** `SyntaxError: Unexpected token...`
**Solution:** Check JSON format in curl command. Use proper quotes.

### Undefined User
**Error:** `User not found`
**Solution:** Check the user ID is correct (copy from create response).

### Encryption Key Warning
**Error:** `WARNING: ENCRYPTION_KEY not found in .env`
**Solution:** Add `ENCRYPTION_KEY=your-secret-key` to `.env`

### MongoDB Connection Error
**Error:** `querySrv ECONNREFUSED`
**Solution:** Check MongoDB URI in `.env` or whitelist IP in MongoDB Atlas.

---

## Testing Checklist

- ✅ Server starts without errors
- ✅ Health check returns 200 OK
- ✅ Create user (alice)
- ✅ Create user (bob)
- ✅ Get all users returns 2 users
- ✅ Get specific user returns correct user
- ✅ Send message from alice to bob
- ✅ Get chat history between alice and bob
- ✅ Get all messages for alice
- ✅ Test duplicate username error
- ✅ Test missing fields error
- ✅ Test invalid user ID error
- ✅ Test 404 error on invalid route
- ✅ Socket.IO connects
- ✅ User join emits event
- ✅ Message sent via Socket.IO
- ✅ User disconnect emits event

---

## Next Steps

1. ✅ Test all endpoints with curl or Postman
2. Test Socket.IO with JavaScript client
3. Build frontend to interact with API
4. Add more validation as needed
5. Deploy to production

---

**Happy Testing!** 🎉

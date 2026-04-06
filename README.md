# 💬 Chat App Backend

A simple Node.js chat application backend built with Express, MongoDB, Socket.IO, and message encryption.

## ✨ Features

- ✅ User management (create/login)
- ✅ Real-time messaging with Socket.IO
- ✅ Message encryption (AES)
- ✅ Online user tracking
- ✅ Chat history retrieval
- ✅ Global error handling
- ✅ Comprehensive logging
- ✅ Input validation

## 📁 Project Structure

```
chat-app-backend/
├── src/
│   ├── app.js                      # Express app configuration
│   ├── server.js                   # Server entry point + Socket.IO
│   ├── config/
│   │   └── db.js                   # MongoDB connection with validation
│   ├── controllers/
│   │   ├── userController.js       # User CRUD operations
│   │   └── messageController.js    # Message CRUD operations
│   ├── models/
│   │   ├── User.js                 # User MongoDB schema
│   │   └── Message.js              # Message MongoDB schema
│   ├── routes/
│   │   ├── userRoutes.js           # User API routes
│   │   └── messageRoutes.js        # Message API routes
│   ├── sockets/
│   │   └── socket.js               # Socket.IO event handlers
│   └── utils/
│       ├── encryption.js           # AES encryption utility
│       └── errorHandler.js         # Error handling middleware
├── .env                            # Environment variables
├── .env.example                    # Environment variables template
├── package.json                    # Dependencies
├── README.md                       # This file
└── .gitignore                      # Git ignore file
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account (free tier available)
- npm or yarn

### 1. Clone/Extract Project

```bash
cd chat-app-backend
```

### 2. Install Dependencies

```bash
npm install
```

This will install:
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `socket.io` - Real-time communication
- `dotenv` - Environment variables
- `cors` - Cross-origin requests
- `crypto-js` - Message encryption

### 3. Configure Environment Variables

Create/update `.env` file with:

```env
# Server Port
PORT=5000

# MongoDB Connection String (get from MongoDB Atlas)
# Format: mongodb+srv://username:password@cluster.mongodb.net/database
MONGO_URI=mongodb+srv://your_username:your_password@cluster.mongodb.net/chatapp?retryWrites=true&w=majority

# Encryption Key (change for security)
ENCRYPTION_KEY=your-secret-key-12345

# Environment
NODE_ENV=development
```

### 4. Get MongoDB Atlas URI

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster (free tier available)
3. Create a database user
4. Click "Connect" → "Drivers"
5. Copy the connection string
6. Replace `<password>` with your database user password

### 5. Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

### Expected Output

```
╔════════════════════════════════════════╗
║   🚀 CHAT APP BACKEND STARTED! 🚀      ║
╠════════════════════════════════════════╣
║  Server: http://localhost:5000         ║
║  Environment: development              ║
║  Socket.IO: ws://localhost:5000        ║
╚════════════════════════════════════════╝
```

---

## 📡 API Endpoints

### User Management

#### Create/Login User
```http
POST /api/users
Content-Type: application/json

{
  "username": "john_doe"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User created successfully",
  "user": {
    "_id": "65a1c2d3e4f5g6h7i8j9k0l1",
    "username": "john_doe",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Get All Users
```http
GET /api/users
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Found 5 users",
  "count": 5,
  "users": [
    {
      "_id": "65a1c2d3e4f5g6h7i8j9k0l1",
      "username": "john_doe",
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    {
      "_id": "65a1c2d3e4f5g6h7i8j9k0l2",
      "username": "jane_smith",
      "createdAt": "2024-01-15T11:00:00.000Z"
    }
  ]
}
```

#### Get Specific User
```http
GET /api/users/:id
```

**Response (200 OK):**
```json
{
  "success": true,
  "user": {
    "_id": "65a1c2d3e4f5g6h7i8j9k0l1",
    "username": "john_doe",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### Messaging

#### Send Message
```http
POST /api/messages
Content-Type: application/json

{
  "senderId": "65a1c2d3e4f5g6h7i8j9k0l1",
  "receiverId": "65a1c2d3e4f5g6h7i8j9k0l2",
  "message": "Hey! How are you?"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Message sent successfully",
  "data": {
    "_id": "65a1d4e5f6g7h8i9j0k1l2m3",
    "sender": {
      "_id": "65a1c2d3e4f5g6h7i8j9k0l1",
      "username": "john_doe"
    },
    "receiver": {
      "_id": "65a1c2d3e4f5g6h7i8j9k0l2",
      "username": "jane_smith"
    },
    "message": "Hey! How are you?",
    "timestamp": "2024-01-15T12:00:00.000Z"
  }
}
```

#### Get Chat History Between Two Users
```http
GET /api/messages/:user1/:user2
```

**Example:**
```http
GET /api/messages/65a1c2d3e4f5g6h7i8j9k0l1/65a1c2d3e4f5g6h7i8j9k0l2
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Found 10 messages",
  "count": 10,
  "user1": {
    "_id": "65a1c2d3e4f5g6h7i8j9k0l1",
    "username": "john_doe"
  },
  "user2": {
    "_id": "65a1c2d3e4f5g6h7i8j9k0l2",
    "username": "jane_smith"
  },
  "messages": [
    {
      "_id": "65a1d4e5f6g7h8i9j0k1l2m3",
      "sender": {
        "_id": "65a1c2d3e4f5g6h7i8j9k0l1",
        "username": "john_doe"
      },
      "receiver": {
        "_id": "65a1c2d3e4f5g6h7i8j9k0l2",
        "username": "jane_smith"
      },
      "message": "Hey! How are you?",
      "timestamp": "2024-01-15T12:00:00.000Z"
    }
  ]
}
```

#### Get All Messages for a User
```http
GET /api/messages/user/:userId
```

---

## 🔌 Socket.IO Events

### Client to Server Events

#### User Join
When user connects, emit this to track them online:
```javascript
socket.emit('userJoin', userId);
```

#### Send Real-time Message
```javascript
socket.emit('sendMessage', {
  senderId: userId1,
  receiverId: userId2,
  message: "Hello!",
  timestamp: new Date()
});
```

#### User Typing
```javascript
socket.emit('userTyping', {
  senderId: userId1,
  receiverId: userId2
});
```

#### User Stop Typing
```javascript
socket.emit('userStopTyping', {
  senderId: userId1,
  receiverId: userId2
});
```

#### Get Online Users
```javascript
socket.emit('getOnlineUsers');
```

### Server to Client Events

#### User Online
```javascript
socket.on('userOnline', (data) => {
  // { userId, socketId, message, onlineCount }
});
```

#### User Offline
```javascript
socket.on('userOffline', (data) => {
  // { userId, socketId, message, onlineCount }
});
```

#### Receive Message
```javascript
socket.on('receiveMessage', (data) => {
  // { senderId, receiverId, message, timestamp, deliveredAt }
});
```

#### Online Users List
```javascript
socket.on('onlineUsers', (data) => {
  // { users: [...], count: number }
});
```

---

## 📋 Testing with Postman

### 1. Create User 1
```
POST http://localhost:5000/api/users
Body: { "username": "alice" }
```
Save the returned `_id` as `USER1_ID`

### 2. Create User 2
```
POST http://localhost:5000/api/users
Body: { "username": "bob" }
```
Save the returned `_id` as `USER2_ID`

### 3. Get All Users
```
GET http://localhost:5000/api/users
```

### 4. Send Message
```
POST http://localhost:5000/api/messages
Body: {
  "senderId": "USER1_ID",
  "receiverId": "USER2_ID",
  "message": "Hello Bob!"
}
```

### 5. Get Chat History
```
GET http://localhost:5000/api/messages/USER1_ID/USER2_ID
```

### 6. Get All Messages for User 1
```
GET http://localhost:5000/api/messages/user/USER1_ID
```

---

## 🔒 Encryption Details

Messages are encrypted using **AES encryption** from `crypto-js` library.

- Algorithm: AES
- Key: `ENCRYPTION_KEY` from `.env`
- Messages are encrypted before saving to database
- Messages are decrypted when retrieved

**Important:** This is basic encryption for learning. For production:
- Use industry-standard encryption libraries
- Implement key management system
- Consider end-to-end encryption
- Use HTTPS/TLS for transport security

---

## 🚨 Error Handling

The app includes comprehensive error handling:

**Expected Error Responses:**

#### Username Already Exists
```json
{
  "success": false,
  "statusCode": 400,
  "message": "Username already exists. Please try a different one."
}
```

#### Missing Required Fields
```json
{
  "success": false,
  "message": "Missing required fields: senderId, receiverId"
}
```

#### User Not Found
```json
{
  "success": false,
  "statusCode": 404,
  "message": "User not found"
}
```

#### MongoDB Connection Error
The app will exit if MongoDB connection fails:
```
❌ ERROR: MONGO_URI is not defined in .env file
   Please add MONGO_URI=your_mongodb_connection_string to .env
```

---

## 📊 Logging

The app logs important events:

```
✅ MongoDB Connected Successfully!
   Database: chatapp

📥 POST /api/users
✅ New user created: alice (65a1c2d3e4f5...)

📥 POST /api/messages
✅ Message sent from alice to bob

🟢 User connected: l8Ky-YRFAAAA...
✅ User joined: 65a1c2d3e4f5... (l8Ky-YRFAAAA...)
   Online users: 1
```

---

## 🔧 Troubleshooting

### MongoDB Connection Failed
1. Check `.env` file has `MONGO_URI`
2. Verify MongoDB Atlas cluster is running
3. Check username/password in URI
4. Ensure IP is whitelisted in MongoDB Atlas (add 0.0.0.0/0 for development)

### Port Already in Use
If port 5000 is busy:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :5000
kill -9 <PID>
```

Or change PORT in `.env`:
```env
PORT=5001
```

### Messages Not Decrypting
- Ensure `ENCRYPTION_KEY` is same when sending and receiving
- `ENCRYPTION_KEY` in `.env` should not change

### Socket.IO Not Connecting
1. Ensure server is running on correct PORT
2. Check CORS settings in `src/server.js`
3. Use WebSocket debugging tools

---

## 📦 Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| express | ^5.2.1 | Web framework |
| mongoose | ^9.3.3 | MongoDB ODM |
| socket.io | ^4.8.3 | Real-time communication |
| dotenv | ^17.4.0 | Environment variables |
| cors | ^2.8.6 | Cross-origin requests |
| crypto-js | ^4.1.1 | Message encryption |

---

## 🚀 Next Steps

### Improvements You Can Add:

1. **Authentication**
   - Add JWT tokens
   - Password hashing with bcrypt
   - User authentication middleware

2. **Database**
   - Add user profiles (email, avatar, bio)
   - Message read receipts
   - User blocking functionality

3. **Features**
   - Group chats
   - File/image sharing
   - Message reactions
   - Voice/video calls

4. **Security**
   - Input sanitization
   - Rate limiting
   - Authentication headers
   - HTTPS/TLS

5. **Deployment**
   - Deploy to Heroku, Railway, or AWS
   - Set up production MongoDB
   - Configure CI/CD pipeline
   - Add monitoring and logging

---

## 📝 License

MIT License - Feel free to use this project for learning!

## 💡 Need Help?

- Check the logs - they're very detailed!
- Review the comments in code - each file is well-documented
- Look at the example requests above
- The `.env.example` file has all configuration details

---

**Happy Coding! 🎉**

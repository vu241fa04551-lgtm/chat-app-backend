# 📋 File Structure & Guide

Your chat app backend has been fully implemented. Here's a guide to each file:

## 🌳 Project Tree

```
chat-app-backend/
│
├── 📄 src/
│   ├── 📄 app.js                    # Express app + middleware
│   ├── 📄 server.js                 # HTTP server + Socket.IO
│   │
│   ├── 📁 config/
│   │   └── 📄 db.js                 # MongoDB connection (validated, error handling)
│   │
│   ├── 📁 controllers/
│   │   ├── 📄 userController.js     # User functions: create, login, list
│   │   └── 📄 messageController.js  # Message functions: send, retrieve, decrypt
│   │
│   ├── 📁 models/
│   │   ├── 📄 User.js               # MongoDB User schema (username, timestamps)
│   │   └── 📄 Message.js            # MongoDB Message schema (sender, receiver, encrypted message)
│   │
│   ├── 📁 routes/
│   │   ├── 📄 userRoutes.js         # User API endpoints (POST, GET)
│   │   └── 📄 messageRoutes.js      # Message API endpoints
│   │
│   ├── 📁 sockets/
│   │   └── 📄 socket.js             # Socket.IO events (user join/leave, messaging)
│   │
│   └── 📁 utils/
│       ├── 📄 encryption.js         # AES encrypt/decrypt functions
│       └── 📄 errorHandler.js       # Error middleware & validation helpers
│
├── 📄 .env                          # Environment variables (MONGO_URI, ENCRYPTION_KEY, PORT)
├── 📄 .env.example                  # Template for .env (copy & fill in your values)
├── 📄 .gitignore                    # Files to ignore in git
├── 📄 package.json                  # Dependencies & scripts
├── 📄 package-lock.json             # Locked dependency versions
│
├── 📄 README.md                     # ⭐ FULL API DOCUMENTATION
├── 📄 QUICKSTART.md                 # 5-minute setup guide
├── 📄 COMPLETION_SUMMARY.md         # This project completion overview
├── 📄 FILE_STRUCTURE.md             # This file
└── 📄 POSTMAN_COLLECTION.json       # Postman API testing collection

```

---

## 📖 File Descriptions

### Core Files (in `src/`)

#### `app.js` - Express Configuration
- Sets up Express server
- Configures middleware (CORS, JSON parser)
- Loads routes (users, messages)
- Implements global error handler
- Handles 404 errors

**Key Functions:**
- Creates Express app instance
- Registers all routes
- Sets up error handling

#### `server.js` - Server Entry Point
- Creates HTTP server
- Configures Socket.IO
- Registers Socket.IO event handlers
- Starts listening on PORT
- Handles graceful shutdown

**Key Functions:**
- Server initialization
- Port management
- Error handling for uncaught exceptions

### Configuration (`src/config/`)

#### `db.js` - Database Connection
- Validates MONGO_URI format
- Attempts MongoDB connection
- Provides helpful error messages
- Handles connection timeouts
- Logs connection status

**Functions:**
- `connectDB()` - Connects to MongoDB with validation

### Controllers (`src/controllers/`)

#### `userController.js` - User Business Logic
- Create or login user (POST /api/users)
- Get all users (GET /api/users)
- Get specific user (GET /api/users/:id)
- Validates duplicate usernames
- Returns user data with timestamps

**Functions:**
- `createOrLoginUser()` - Sign up or sign in
- `getAllUsers()` - List all users  
- `getUserById()` - Get specific user

#### `messageController.js` - Message Business Logic
- Send message (encrypts before saving)
- Get chat history between users (decrypts)
- Get all messages for user
- Verifies users exist
- Handles encryption/decryption

**Functions:**
- `sendMessage()` - Save encrypted message
- `getChatHistory()` - Retrieve & decrypt messages
- `getUserMessages()` - All messages for a user

### Models (`src/models/`)

#### `User.js` - User Schema
Properties:
- `username` (String, unique, required)
- `createdAt` (Date, auto)
- `updatedAt` (Date, auto)

Indexes:
- Username lookup optimization

#### `Message.js` - Message Schema
Properties:
- `sender` (ObjectId → User, required)
- `receiver` (ObjectId → User, required)
- `message` (String, encrypted, required)
- `timestamp` (Date, default: now)
- `createdAt` (Date, auto)
- `updatedAt` (Date, auto)

Indexes:
- sender + receiver (for chat history)
- receiver (for notifications)
- timestamp (for sorting)

### Routes (`src/routes/`)

#### `userRoutes.js` - User API Routes
```
POST   /api/users              Create/login user
GET    /api/users              List all users
GET    /api/users/:id          Get specific user
```

#### `messageRoutes.js` - Message API Routes
```
POST   /api/messages                   Send message
GET    /api/messages/user/:userId      Get user's messages
GET    /api/messages/:user1/:user2     Get chat history
```

### Socket.IO (`src/sockets/`)

#### `socket.js` - Real-time Events
**Events Emitted:**
- `userOnline` - User connected, with details
- `userOffline` - User disconnected
- `receiveMessage` - Real-time message delivery
- `userTypingEvent` - User is typing
- `userStopTypingEvent` - User stopped typing
- `onlineUsers` - List of online users

**Events Received:**
- `userJoin` - User enters app
- `sendMessage` - Send message in real-time
- `userTyping` - Emit typing indicator
- `userStopTyping` - Stop typing indicator
- `getOnlineUsers` - Request online users list
- `disconnect` - User left/disconnected

### Utilities (`src/utils/`)

#### `encryption.js` - Message Encryption
**Functions:**
- `encryptMessage(message)` - AES encrypt
- `decryptMessage(encryptedMessage)` - AES decrypt

**Details:**
- Algorithm: AES
- Key: ENCRYPTION_KEY from .env
- Library: crypto-js

#### `errorHandler.js` - Error Handling
**Classes:**
- `AppError` - Custom error class

**Functions:**
- `errorHandler()` - Global error middleware
- `catchAsyncErrors()` - Wrap async route handlers
- `validateFields()` - Validate required fields

**Features:**
- Catches all errors
- Returns consistent format
- Handles MongoDB errors
- Validation errors
- Helpful error messages

---

## 📝 Configuration Files

#### `.env` - Environment Variables
```env
PORT=5000
MONGO_URI=mongodb+srv://...
ENCRYPTION_KEY=your-secret-key
NODE_ENV=development
```

#### `.env.example` - Template
Copy this, rename to `.env`, and fill in your values

#### `.gitignore` - Git Ignore Rules
Prevents committing:
- `node_modules/`
- `.env` files
- Logs
- IDE files
- Test coverage

---

## 📚 Documentation Files

#### `README.md` ⭐ **START HERE**
- Full API documentation
- Setup instructions
- All endpoint examples
- Socket.IO events
- Troubleshooting guide
- Testing instructions

#### `QUICKSTART.md` - Fast Setup
- 5-minute setup guide
- Quick test commands
- Workflow examples
- Troubleshooting tips

#### `COMPLETION_SUMMARY.md` - Project Overview
- What was implemented
- Final structure
- Next steps
- Requirements checklist

#### `FILE_STRUCTURE.md` - This File
- Guide to each file
- Project organization
- File descriptions

#### `POSTMAN_COLLECTION.json` - API Testing
- Pre-built API requests
- Variable support
- Ready to import

---

## 🔄 Data Flow

### Creating a User Flow
```
Client
  ↓
POST /api/users
  ↓
userController.createOrLoginUser()
  ↓
User.findOne() or User.create()
  ↓
Database (MongoDB)
  ↓
Response with user ID
```

### Sending a Message Flow
```
Client
  ↓
POST /api/messages
  ↓
messageController.sendMessage()
  ↓
encryptMessage() - AES encrypt
  ↓
Message.create()
  ↓
Save encrypted to Database
  ↓
Response to sender
  ↓
Socket.IO: emit('receiveMessage') → Recipients
```

### Receiving Messages Flow
```
Client A (via Socket.IO)
  ↓
socket.emit('sendMessage')
  ↓
Socket.IO handler in socket.js
  ↓
io.emit('receiveMessage') → All clients
  ↓
Client B receives in real-time
```

---

## 🚀 Running the Server

### Development Mode
```bash
npm run dev    # With nodemon (auto-reload)
```

### Production Mode
```bash
npm start      # Plain node
```

### What Happens
1. `server.js` initializes
2. Loads `.env` file
3. Connects to MongoDB (with validation)
4. Starts Express on PORT
5. Starts Socket.IO server
6. Listens for requests and events
7. Logs status to console

---

## 📊 Database Schema

### Users Collection
```json
{
  "_id": ObjectId,
  "username": "alice",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

### Messages Collection
```json
{
  "_id": ObjectId,
  "sender": ObjectId,          // Ref to User
  "receiver": ObjectId,        // Ref to User
  "message": "U2FsdGVkX1...",  // AES encrypted
  "timestamp": "2024-01-15T12:00:00.000Z",
  "createdAt": "2024-01-15T12:00:00.000Z",
  "updatedAt": "2024-01-15T12:00:00.000Z"
}
```

---

## ✨ Key Features by File

| Feature | Files |
|---------|-------|
| User Management | userController.js, User.js, userRoutes.js |
| Messages | messageController.js, Message.js, messageRoutes.js |
| Encryption | encryption.js, messageController.js |
| Real-time | socket.js, server.js |
| Error Handling | errorHandler.js, app.js |
| Database | db.js, config/ |
| APIs | app.js, routes/ |
| Validation | errorHandler.js, controllers/ |

---

## 🔐 Security Components

| Component | File | Purpose |
|-----------|------|---------|
| Encryption | `encryption.js` | AES encrypt/decrypt |
| Validation | `errorHandler.js` | Input validation |
| Error Handling | `errorHandler.js`, `app.js` | Proper error messages |
| Status Codes | `controllers/` | HTTP status codes |
| Logging | `db.js`, `socket.js` | Activity logging |

---

## 📚 Where to Find Things

**Want to...**
- Add a new API endpoint? → Edit `src/controllers/` and `src/routes/`
- Change database schema? → Edit `src/models/`
- Add Socket.IO events? → Edit `src/sockets/socket.js`
- Change encryption? → Edit `src/utils/encryption.js`
- Modify error handling? → Edit `src/utils/errorHandler.js`
- Add middleware? → Edit `src/app.js`
- Configure server? → Edit `src/server.js`

---

## ✅ All Files Implemented

- ✅ src/app.js
- ✅ src/server.js
- ✅ src/config/db.js
- ✅ src/controllers/userController.js
- ✅ src/controllers/messageController.js
- ✅ src/models/User.js
- ✅ src/models/Message.js
- ✅ src/routes/userRoutes.js
- ✅ src/routes/messageRoutes.js
- ✅ src/sockets/socket.js
- ✅ src/utils/encryption.js
- ✅ src/utils/errorHandler.js
- ✅ .env
- ✅ .env.example
- ✅ .gitignore
- ✅ package.json
- ✅ README.md
- ✅ QUICKSTART.md
- ✅ COMPLETION_SUMMARY.md
- ✅ POSTMAN_COLLECTION.json

**Total:** 20 files, fully implemented and documented!

---

**Ready to start?** Check out `QUICKSTART.md` or `README.md` 🚀

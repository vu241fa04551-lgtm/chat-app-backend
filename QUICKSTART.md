# 🚀 Quick Start Guide

Get your Chat App Backend running in 5 minutes!

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up MongoDB Atlas

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up (free account)
3. Create a cluster (choose free tier)
4. Create a database user with a password
5. Click "Connect" > "Drivers"
6. Copy the connection string

## Step 3: Update .env File

Open `.env` and update:

```env
MONGO_URI=mongodb+srv://your_username:your_password@your_cluster.mongodb.net/chatapp?retryWrites=true&w=majority
ENCRYPTION_KEY=your-secret-key-here
```

**Important:** Replace `your_password` with your database user's password!

## Step 4: Start the Server

```bash
npm run dev
```

You should see:
```
╔════════════════════════════════════════╗
║   🚀 CHAT APP BACKEND STARTED! 🚀      ║
╠════════════════════════════════════════╣
║  Server: http://localhost:5000         ║
║  Environment: development              ║
║  Socket.IO: ws://localhost:5000        ║
╚════════════════════════════════════════╝
```

## Step 5: Test with Postman

1. Open Postman
2. Import `POSTMAN_COLLECTION.json` file
3. Try the requests!

### Quick Test (Using curl):

```bash
# Create a user
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"username":"alice"}'

# Get all users
curl http://localhost:5000/api/users
```

---

## 📁 Project Structure

```
src/
├── app.js                   # Express app
├── server.js                # Server + Socket.IO
├── config/
│   └── db.js                # MongoDB connection
├── controllers/
│   ├── userController.js    # User logic
│   └── messageController.js # Message logic
├── models/
│   ├── User.js              # User schema
│   └── Message.js           # Message schema
├── routes/
│   ├── userRoutes.js        # User APIs
│   └── messageRoutes.js     # Message APIs
├── sockets/
│   └── socket.js            # Socket.IO events
└── utils/
    ├── encryption.js        # AES encryption
    └── errorHandler.js      # Error middleware
```

---

## 🔗 Main API Routes

| Method | Route | Purpose |
|--------|-------|---------|
| POST | `/api/users` | Create/login user |
| GET | `/api/users` | List all users |
| GET | `/api/users/:id` | Get specific user |
| POST | `/api/messages` | Send message |
| GET | `/api/messages/:u1/:u2` | Get chat history |
| GET | `/api/messages/user/:id` | Get user's messages |

---

## 🔴 Troubleshooting

### MongoDB Connection Failed

**Error:** `ECONNREFUSED` or `authentication failed`

**Fix:**
1. Check `.env` has correct `MONGO_URI`
2. Verify password (usually the issue!)
3. Check IP whitelist in MongoDB Atlas (add `0.0.0.0/0` for dev)

### Port Already in Use

**Error:** `EADDRINUSE :::5000`

**Fix:** Change PORT in `.env` to something else (e.g., 5001)

### Dependencies Not Installing

**Error:** `npm error`

**Fix:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules
rm -rf node_modules

# Reinstall
npm install
```

---

## 💡 Example Workflow

### 1. Create Two Users

```bash
# User 1: Alice
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"username":"alice"}'

# Copy the returned _id → USER1_ID

# User 2: Bob
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{"username":"bob"}'

# Copy the returned _id → USER2_ID
```

### 2. Send a Message

```bash
curl -X POST http://localhost:5000/api/messages \
  -H "Content-Type: application/json" \
  -d '{
    "senderId":"USER1_ID",
    "receiverId":"USER2_ID",
    "message":"Hey Bob! How are you?"
  }'
```

### 3. Get Chat History

```bash
curl http://localhost:5000/api/messages/USER1_ID/USER2_ID
```

---

## 📚 Next Steps

1. **Read the README.md** for detailed API documentation
2. **Explore the code** - it's well-commented!
3. **Try Socket.IO** - check `src/sockets/socket.js`
4. **Add features** - user profiles, group chats, etc.

---

## 🎉 You're All Set!

Your chat backend is ready to go. Start building amazing things!

Need help? Check the detailed README.md or the comments in the code.

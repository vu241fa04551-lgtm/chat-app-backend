# Phase 10: Backend Deployment Guide

## 🚀 Quick Start
Your backend is production-ready! It has:
- ✅ `npm start` script ready
- ✅ Environment-based configuration (.env)
- ✅ CORS configured
- ✅ Rate limiting enabled
- ✅ Error handling middleware

---

## 📋 Pre-Deployment Checklist

Before deploying, ensure you have:

1. **MongoDB Atlas account** (database)
   - Create a cluster (free tier available)
   - Create a user with strong password
   - Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/chatapp`

2. **Firebase Project** (for FCM push notifications)
   - Create service account
   - Download JSON key
   - Extract `FCM_SERVER_KEY` from the JSON

3. **Generate Secrets**
   ```bash
   # JWT_SECRET (32+ chars)
   openssl rand -base64 32
   
   # ENCRYPTION_KEY (32+ chars)
   openssl rand -base64 32
   ```

4. **Frontend URL** (you'll need this for CORS)
   - If deploying to Vercel/Netlify: get that URL
   - If using React Native: use specific IP/domain

---

## 🔧 Preparing for Production

### Step 1: Update Environment Configuration

**Copy `.env.example` as reference:**
```bash
cp .env.example .env.production
```

**Critical changes from development to production:**
- `NODE_ENV=production` (not development)
- `BASE_URL=https://your-domain.com` (not localhost)
- `ALLOWED_ORIGINS=https://your-frontend.com` (not *)
- `JWT_SECRET` use a strong random 32+ character string
- `ENCRYPTION_KEY` use a strong random 32+ character string
- `MONGO_URI` use production MongoDB Atlas connection
- `FCM_SERVER_KEY` (optional, for push notifications)

### Step 2: Test Production Locally

```bash
# Install all dependencies
npm install

# Test the server with production config
NODE_ENV=production npm start
```

Visit `http://localhost:5000` and test:
- `/api/auth/login` endpoint
- `/api/messages` endpoint
- WebSocket connection

---

## 🔴 Render.com Deployment

### Step 1: Create Render Account
1. Go to [render.com](https://render.com)
2. Sign up (free tier available)
3. Connect your GitHub account (or use manual deploy)

### Step 2: Create Web Service
1. Click **New** → **Web Service**
2. Select **Deploy from a Git repository** (if GitHub connected)
3. Or upload ZIP of your project
4. Repository: Select `tentochart` or upload files

### Step 3: Configure Service
- **Name:** `chatapp-backend` (or your choice)
- **Runtime:** `Node`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment:** Select **Free** tier

### Step 4: Set Environment Variables
In Render dashboard, go to your service → **Environment**:

```
NODE_ENV=production
PORT=5000
BASE_URL=https://chatapp-backend-xxxxx.onrender.com (you'll get this URL)
JWT_SECRET=<your-32-char-secret>
ENCRYPTION_KEY=<your-32-char-encryption-key>
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/chatapp?retryWrites=true&w=majority
ALLOWED_ORIGINS=https://your-frontend.com,https://chatapp-backend-xxxxx.onrender.com
FCM_SERVER_KEY=<optional>
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=52428800
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
```

### Step 5: Deploy
1. Click **Create Web Service**
2. Render will automatically deploy
3. Get your URL: `https://chatapp-backend-xxxxx.onrender.com`
4. Update `BASE_URL` environment variable with this URL

---

## 🟦 Railway.app Deployment

### Step 1: Create Railway Account
1. Go to [railway.app](https://railway.app)
2. Sign up (free tier: $5 credit)
3. Connect GitHub or create new project

### Step 2: Create New Project
1. Click **New Project**
2. Select **GitHub Repo** (if connected) or **Deploy from GitHub**
3. Select your `tentochart` repository

### Step 3: Add Node Service
1. In your project, click **+ New Service**
2. Select **GitHub** repository
3. Select `chat-app-backend` folder if multi-repo

### Step 4: Configure Service
- **Service name:** `backend`
- **Root directory:** `chat-app-backend`
- **Start command:** `npm start`

### Step 5: Set Environment Variables
In Railway, go to **Variables** tab:

```
NODE_ENV=production
PORT=5000
BASE_URL=https://<railway-url>.up.railway.app
JWT_SECRET=<your-32-char-secret>
ENCRYPTION_KEY=<your-32-char-encryption-key>
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/chatapp?retryWrites=true&w=majority
ALLOWED_ORIGINS=https://your-frontend.com,https://<railway-url>.up.railway.app
FCM_SERVER_KEY=<optional>
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=52428800
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
```

### Step 6: Deploy
1. Railway auto-deploys on git push
2. Monitor in **Build & Deploy** logs
3. Get your URL from **Deployments** tab

---

## 📱 Mobile App Configuration

After deployment, update your React Native app to use the production backend:

**For React Native (ChatApp/):**
```javascript
// In src/socket/index.js or wherever you initialize Socket.IO
const SOCKET_URL = process.env.REACT_APP_BACKEND_URL || 'https://chatapp-backend-xxxxx.onrender.com';
const socket = io(SOCKET_URL);

// In src/services/api.js
const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'https://chatapp-backend-xxxxx.onrender.com';
```

Set environment variable in React Native:
```bash
REACT_APP_BACKEND_URL=https://chatapp-backend-xxxxx.onrender.com
```

---

## 🐛 Troubleshooting

### Issue: "Cannot connect to server"
- **Solution:** Check ALLOWED_ORIGINS in .env includes your frontend URL
- Add `https://localhost:19000` if testing with Expo

### Issue: "CORS error"
- **Solution:** Update ALLOWED_ORIGINS to include your frontend URL
- Remove the `*` wildcard in production
- Add both HTTP and HTTPS versions

### Issue: "Database connection failed"
- **Solution:** 
  1. Check MONGO_URI is correct
  2. Verify MongoDB Atlas IP whitelist includes deployment server
  3. Add `0.0.0.0/0` to allow all IPs (test only)

### Issue: "File upload not working"
- **Solution:** Check /uploads directory is writable on server
- For Render/Railway, use database or cloud storage instead
- See Phase 3 for cloud upload setup

### Issue: "Notifications not sent"
- **Solution:** 
  1. Set FCM_SERVER_KEY in environment
  2. Register FCM token from mobile app
  3. Add FCM implementation to frontend

---

## 📊 Monitoring

### Render.com Monitoring
- Go to service → **Logs** tab
- View real-time logs
- Set up alerts in **Settings**

### Railway.app Monitoring
- Go to **Deployments** tab
- View logs in build output
- Monitor in **Analytics** section

### Manual Health Check
```bash
curl https://your-backend.com/api/health
# or test login
curl -X POST https://your-backend.com/api/auth/login -H "Content-Type: application/json" -d '{"email":"test@test.com","password":"test"}'
```

---

## 🔐 Security Checklist

Before going live:

- [ ] `NODE_ENV=production` in remote .env
- [ ] Strong JWT_SECRET (32+ chars, random)
- [ ] Strong ENCRYPTION_KEY (32+ chars, random)
- [ ] ALLOWED_ORIGINS set to specific frontend URL (not wildcards)
- [ ] MongoDB user has strong password
- [ ] Rate limiting enabled
- [ ] No sensitive keys in git (use .gitignore)
- [ ] SSL/TLS enabled (automatic on Render/Railway)
- [ ] CORS headers are restrictive

---

## 📝 Environment Variables Summary

| Variable | Development | Production | Required |
|----------|-----------|-----------|----------|
| NODE_ENV | development | production | ✓ |
| PORT | 5000 | 5000 | ✓ |
| BASE_URL | http://localhost:5000 | https://your-domain | ✓ |
| JWT_SECRET | test secret | strong random 32+ | ✓ |
| ENCRYPTION_KEY | testsecret123 | strong random 32+ | ✓ |
| MONGO_URI | local/atlas dev | atlas production | ✓ |
| ALLOWED_ORIGINS | * (testing) | specific URL | ✓ |
| FCM_SERVER_KEY | empty | firebase key | optional |
| UPLOAD_DIR | ./uploads | ./uploads | ✓ |
| MAX_FILE_SIZE | 52428800 (50MB) | 52428800 (50MB) | ✓ |

---

## 🎯 Next Steps

1. **Deploy to Render/Railway** (choose one)
2. **Test all endpoints** from mobile app
3. **Monitor logs** for errors
4. **Phase 11:** Set up Capacitor for APK build
5. **Phase 12:** Mobile optimization (splash, icons)
6. **Phase 13:** Build signed APK

---

## 📞 Support

**Quick Commands for Render:**
```bash
# View live logs
render logs chatapp-backend

# Redeploy
render deploy chatapp-backend
```

**Quick Commands for Railway:**
```bash
# CLI login
railway login

# Deploy
railway up
```

---

**Status:** Phase 10 COMPLETE ✅
**Next:** Phase 11 - Capacitor Setup

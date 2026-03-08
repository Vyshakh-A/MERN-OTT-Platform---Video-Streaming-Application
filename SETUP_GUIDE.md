# 🚀 Setup Guide - MERN Video Streaming Platform

Complete step-by-step instructions to get your video streaming application running.

---

## 📋 Prerequisites

Before you start, make sure you have installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (local or Atlas)
    - Local: [Download Community Edition](https://www.mongodb.com/try/download/community)
    - Cloud: [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free tier available)
- **npm** (comes with Node.js)
- **Git** (optional, for version control)

### Verify Installation

```bash
node --version    # Should show v16+
npm --version     # Should show 8+
mongod --version  # Should show version info
```

---

## 🗄️ Step 1: Set Up MongoDB

### Option A: Local MongoDB (Recommended for Development)

#### Windows:

1. Download MongoDB Community Edition
2. Run the installer and follow prompts
3. Choose "Install MongoDB as a Service"
4. Start MongoDB:
    ```bash
    mongod
    ```
    You should see: `Waiting for connections on port 27017`

#### macOS:

```bash
brew install mongodb-community
brew services start mongodb-community
```

#### Linux:

```bash
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

### Option B: MongoDB Atlas (Cloud)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create free account
3. Create cluster (select M0 for free)
4. Get connection string
5. Update `server/.env`:
    ```
    MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/videostream
    ```

### Verify MongoDB is Running

```bash
mongosh  # Connect to local MongoDB
# You should see: replSet? Ready to start
# Type: exit
```

---

## 📦 Step 2: Install Backend Dependencies

```bash
cd server
npm install
```

This installs:

- `express` - Web framework
- `mongoose` - MongoDB ODM
- `jsonwebtoken` - Authentication
- `bcryptjs` - Password hashing
- `cors` - Cross-origin requests
- `socket.io` - Real-time WebSocket communication for Watch2gether
- `dotenv` - Environment variables

**Expected time**: 2-3 minutes

---

## ⚙️ Step 3: Configure Backend Environment

Create `server/.env` file:

```bash
# For Local MongoDB
MONGODB_URI=mongodb://localhost:27017/videostream
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development

# For MongoDB Atlas
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/videostream
```

**Important**:

- Change `JWT_SECRET` to a random string for production
- Keep `.env` out of Git (add to `.gitignore`)

---

## 🌱 Step 4: Seed Initial Data

The application comes with 20 pre-loaded videos.

```bash
cd server
npm run seed
```

You should see:

```
✅ Connected to MongoDB
✅ Database cleared
✅ 20 videos created
✅ Test user created
✅ Seeding complete!
```

**What gets created:**

- 20 sample videos in database
- 1 test admin account: `admin@example.com / admin123`
- Placeholder entries for video files and thumbnails

---

## 🎬 Step 5: Start Backend Server

```bash
cd server
npm run dev
```

**Success indicators:**

```
✅ MongoDB connected successfully
✅ Server running on port 5000
✅ Listening at http://localhost:5000
```

**Keep this terminal open!** ☝️

---

## 🎨 Step 6: Install Frontend Dependencies

Open **new terminal** and run:

```bash
cd client
npm install
```

This installs:

- `react` - UI library
- `vite` - Build tool
- `react-router-dom` - Routing
- `tailwindcss` - Styling
- `socket.io-client` - Real-time client for Watch2gether features
- `axios` - HTTP client

**Expected time**: 2-3 minutes

---

## 🌐 Step 7: Configure Frontend Environment

Create `client/.env.local`:

```
VITE_API_BASE_URL=http://localhost:5000
```

---

## 🚀 Step 8: Start Frontend Development Server

In the **new terminal** (where you installed frontend):

```bash
cd client
npm run dev
```

**Success indicators:**

```
  VITE v5.0.0  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

---

## ✅ Verify Everything Works

Open browser and visit: **http://localhost:5173**

You should see:

- ✅ 20 video cards on home page
- ✅ Click on a video to see details
- ✅ Click "Play Now" to stream video

### Test Admin Features

1. Click "Login" button
2. Use credentials:
    ```
    Email: admin@example.com
    Password: admin123
    ```
3. You should see "Admin Dashboard" link
4. Click to access video management

### Test API Directly

```bash
# Get all videos
curl http://localhost:5000/api/videos

# Login and get token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'

# Should see: {"token":"eyJhbG...",...}

# Get all Watch2gether rooms
curl http://localhost:5000/api/watch2gether/rooms

# Create a new room (requires token from login)
curl -X POST http://localhost:5000/api/watch2gether/rooms \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"roomTitle":"Watch Party","videoId":"VIDEO_ID"}'
```

### Test Watch2gether Feature

1. On home page, find a video
2. Look for "Watch Together" or similar button
3. Click to create a room
4. You'll get a shareable link
5. Open the link in another browser tab/window to simulate a friend joining
6. Send emoji reactions and watch them animate across the screen

---

## 📁 File Structure After Setup

```
server/
├── .env                 ← Your environment config (created)
├── node_modules/        ← Dependencies (auto-created)
├── uploads/
│   ├── videos/          ← Video files
│   └── thumbnails/      ← Thumbnail images
├── models/              ← Database schemas
├── controllers/         ← Business logic
├── routes/              ← API endpoints
└── server.js

client/
├── .env.local           ← Your environment config (created)
├── node_modules/        ← Dependencies (auto-created)
├── src/
│   ├── pages/           ← Page components
│   ├── components/      ← Reusable components
│   ├── context/         ← Auth context
│   └── App.jsx
└── vite.config.js
```

---

## 🎯 What's Running Now

| Service     | URL                   | Purpose            |
| ----------- | --------------------- | ------------------ |
| Backend API | http://localhost:5000 | REST API endpoints |
| Frontend    | http://localhost:5173 | React application  |
| MongoDB     | localhost:27017       | Database           |

---

## 🐛 Troubleshooting Setup

### Port Already in Use

**Error**: `EADDRINUSE: address already in use :::5000`

**Solution**:

```bash
# Kill process on port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -ti:5000 | xargs kill -9
```

### MongoDB Connection Failed

**Error**: `MongooseError: Cannot connect to localhost:27017`

**Solutions**:

1. Check MongoDB is running: `mongod` or `brew services start mongodb-community`
2. Check connection string in `.env`
3. If using Atlas, ensure IP is whitelisted

### Module Not Found Errors

**Solution**: Reinstall dependencies

```bash
cd server && rm -rf node_modules package-lock.json
npm install
```

### Videos Not Loading

**Solution**:

1. Check seed ran: `npm run seed` in `server/` directory
2. Verify MongoDB connected: Check for ✅ in server logs
3. Check `/api/debug/files` endpoint for file status

---

## 📚 Next Steps

1. **Verify Everything**: See [VERIFICATION_CHECKLIST.md](./VERIFICATION_CHECKLIST.md)
2. **Understanding the Project**: Read [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)
3. **Having Issues?**: Check [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)

---

## 💾 Useful Commands

```bash
# View MongoDB collections
mongosh
> show databases
> use videostream
> show collections
> db.videos.count()

# Clear database and reseed
cd server
npm run seed

# Debug file status
curl http://localhost:5000/api/debug/files

# View logs
tail -f server/logs.txt (if logging enabled)
```

---

**You're all set! Enjoy your video streaming platform! 🎉**

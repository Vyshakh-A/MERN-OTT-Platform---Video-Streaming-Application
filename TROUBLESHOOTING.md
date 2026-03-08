# 🆘 Troubleshooting Guide - MERN Video Streaming Platform

Common issues and their solutions.

---

## 🔧 Backend Issues

### Backend Won't Start

**Error**: `Error: Cannot find module 'express'`

**Solution**:

```bash
cd server
npm install
npm run dev
```

---

### MongoDB Connection Failed

**Error**:

```
MongooseError: Cannot connect to mongodb://localhost:27017/videostream
or
connection refused
```

**Solutions**:

1. **Check if MongoDB is running:**

    ```bash
    # Windows: Check in Services or run
    mongod

    # macOS:
    brew services list | grep mongodb

    # Linux:
    sudo systemctl status mongod
    ```

2. **If not running, start it:**

    ```bash
    # Windows: Run mongod in terminal
    mongod

    # macOS:
    brew services start mongodb-community

    # Linux:
    sudo systemctl start mongod
    ```

3. **Check connection string in `.env`:**

    ```
    MONGODB_URI=mongodb://localhost:27017/videostream
    ```

4. **Test MongoDB connection:**

    ```bash
    mongosh  # or mongo
    > show databases
    ```

5. **If using MongoDB Atlas:**
    - Ensure whitelist IP includes your computer
    - Check username/password
    - Connection string format:
        ```
        MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/videostream
        ```

---

### Port 5000 Already in Use

**Error**: `EADDRINUSE: address already in use :::5000`

**Solution**:

**Windows**:

```cmd
# Find process using port 5000
netstat -ano | findstr :5000

# Kill process (replace PID with actual number)
taskkill /PID 12345 /F
```

**macOS/Linux**:

```bash
# Find and kill process
lsof -ti:5000 | xargs kill -9

# Or find which process:
lsof -i :5000
```

**Alternative**: Use different port in `.env`:

```
PORT=5001
```

---

### CORS Error in Browser

**Error**:

```
Access to XMLHttpRequest at 'http://localhost:5000/api/videos'
from origin 'http://localhost:5173' has been blocked by CORS policy
```

**Solution**:

Check `server/server.js` has CORS enabled:

```javascript
const cors = require("cors");
app.use(cors());
```

Or specify allowed origins:

```javascript
app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true,
    }),
);
```

If missing, add to server.js before routes.

---

### JWT Token Errors

**Error**: `JsonWebTokenError: invalid token` or `TokenExpiredError`

**Solutions**:

1. **Invalid JWT_SECRET**: Ensure `.env` has `JWT_SECRET` set
2. **Token encoding issue**: Check auth middleware
3. **Clear browser storage and login again**:
    ```bash
    # In browser console
    localStorage.clear()
    sessionStorage.clear()
    ```

---

### Database Seeding Fails

**Error**: `Database already has data` or seed won't run

**Solution**:

Clear and reseed:

```bash
cd server
npm run seed
```

If that fails, manually clear:

```bash
mongosh
> use videostream
> show collections
> db.users.deleteMany({})
> db.videos.deleteMany({})
> db.viewlogs.deleteMany({})
> exit
```

Then run seed again.

---

### Files Path Issues

**Error**: `ENOENT: no such file or directory` when accessing videos

**Solution**:

Ensure directories exist:

```bash
# Create if missing
mkdir -p server/uploads/videos
mkdir -p server/uploads/thumbnails
```

---

## 🎨 Frontend Issues

### Frontend Won't Start

**Error**: `Error: Cannot find module 'react'`

**Solution**:

```bash
cd client
npm install
npm run dev
```

---

### Port 5173 Already in Use

**Error**: `Port 5173 is already in use`

**Solution**:

**Windows**:

```cmd
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

**macOS/Linux**:

```bash
lsof -ti:5173 | xargs kill -9
```

**OR** let Vite use different port:

```bash
npm run dev -- --port 5174
```

---

### Blank Page or 404 Errors

**Error**: Home page shows blank or 404 error

**Solutions**:

1. **Check React compiled successfully:**

    ```bash
    npm run dev
    # Look for: done in Xms
    ```

2. **Clear browser cache:**
    - Press `Ctrl+Shift+Del` (or `Cmd+Shift+Del` on Mac)
    - Clear all data and reload

3. **Check API connection:**
    - Open browser DevTools (F12)
    - Go to Network tab
    - Reload page
    - Check if API calls are failing

4. **Verify backend is running:**
    ```bash
    curl http://localhost:5000/api/videos
    ```

---

### Videos Not Loading

**Error**: Video cards appear but no data/images

**Causes & Solutions**:

**1. Backend not running:**

```bash
cd server
npm run dev
```

**2. Database not seeded:**

```bash
cd server
npm run seed
```

**3. API endpoint error:**

```bash
# Test API
curl http://localhost:5000/api/videos
# Should return JSON array
```

**4. Check browser console (F12):**

- Look for error messages
- Check Network tab for failed requests
- Verify response status codes

**5. CORS blocked:**

- See CORS Error section above

---

### Images/Thumbnails Not Loading

**Error**: Video cards show but no thumbnail images

**Solutions**:

1. **Check files exist:**

    ```bash
    curl http://localhost:5000/api/debug/files
    # Look for thumbnail status
    ```

2. **Verify file paths:**
    - Thumbnails should be in: `server/uploads/thumbnails/`
    - Files should match video IDs

3. **Check image MIME types:**
    - Ensure `.jpg` or `.png` files
    - Not corrupted

4. **Reseed database:**
    ```bash
    cd server
    npm run seed
    ```

---

### Login Not Working

**Error**: Login button doesn't work or redirects fail

**Solutions**:

1. **Check credentials:**

    ```
    Email: admin@example.com
    Password: admin123
    ```

2. **Clear storage and try again:**

    ```javascript
    // In browser console (F12)
    localStorage.clear();
    location.reload();
    ```

3. **Check backend auth endpoint:**

    ```bash
    curl -X POST http://localhost:5000/api/auth/login \
      -H "Content-Type: application/json" \
      -d '{"email":"admin@example.com","password":"admin123"}'
    # Should return: {"token":"...","user":{...}}
    ```

4. **Check AuthContext in app:**
    - Verify token is stored in localStorage
    - Check if routes are protected correctly

---

### Streaming Issues

**Error**: Video plays briefly then stops or won't load

**Solutions**:

1. **Check video file exists:**

    ```bash
    curl http://localhost:5000/api/debug/files
    ```

2. **Test direct stream:**

    ```bash
    curl http://localhost:5000/api/videos/stream/<VIDEO_ID>
    ```

    Should download file without errors

3. **Check file size:**
    - Very large files may timeout
    - Test with smaller file first

4. **Browser compatibility:**
    - Use Chrome, Firefox, or Safari
    - Check DevTools for specific errors

---

## 🔍 General Debugging

### Check What's Connected

```bash
# Backend status
curl http://localhost:5000

# API health
curl http://localhost:5000/api/videos
curl http://localhost:5000/api/debug/files

# Database
mongosh
> show databases
```

### View Application Logs

**Backend logs:**

```bash
# If running in terminal, you'll see all logs
# Look for errors in red

# Or check server logs file if configured
tail -f server/logs.txt
```

**Browser logs:**

1. Open DevTools (F12)
2. Go to "Console" tab
3. Look for red errors
4. Check "Network" tab for request/response details

---

### Enable Debug Mode

**Backend**:

```bash
# In terminal
NODE_ENV=development npm run dev
```

**Frontend** (in browser console):

```javascript
localStorage.setItem("DEBUG", "true");
location.reload();
```

---

## 🚀 Performance Issues

### Application Slow

**Causes**:

1. **Too many database queries:**
    - Limit results: `GET /api/videos?limit=10`
    - Use pagination

2. **Large video files:**
    - Use video compression tools
    - Test with smaller files first
    - Check bandwidth

3. **Network latency:**
    - Check internet connection
    - Ping backend: `ping localhost`

**Solutions**:

```bash
# Clear cache
rm -rf client/node_modules/.vite

# Rebuild frontend
cd client
npm run build

# Check performance
# DevTools > Performance tab > Record
```

---

## 🎭 Watch2gether Issues

### Real-time Features Not Working

**Error**: Emoji reactions don't appear or user count doesn't update

**Causes & Solutions**:

1. **Socket.io connection failed:**

    ```bash
    # Check server is running with Socket.io
    npm run dev
    # Look for socket.io initialization in logs
    ```

2. **Check WebSocket connection in browser:**

    ```javascript
    // In browser console (F12)
    // Socket.io client should connect
    // Check Network > WS tab for WebSocket connection
    ```

3. **CORS issue with WebSocket:**
    - Ensure backend has correct CORS settings
    - Check `server.js` has: `origin: "http://localhost:5173"`

4. **Port 5000 not accessible:**
    ```bash
    # Test connection
    curl http://localhost:5000/api/watch2gether/rooms
    ```

### Rooms Not Creating

**Error**: Can't create watch2gether room or room list empty

**Solutions**:

1. **Verify Watch2gether routes are registered:**

    ```bash
    curl http://localhost:5000/api/watch2gether/rooms
    # Should return array (empty or with rooms)
    ```

2. **Check authentication token:**

    ```bash
    # Must have valid JWT token for creating rooms
    curl -X POST http://localhost:5000/api/watch2gether/rooms \
      -H "Authorization: Bearer YOUR_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{"roomTitle":"Test","videoId":"VALID_ID"}'
    ```

3. **Verify video ID is valid:**
    ```bash
    curl http://localhost:5000/api/videos
    # Copy a valid video ID and use it in room creation
    ```

### Emoji Reactions Not Showing

**Error**: Click emoji bar but nothing appears

**Solutions**:

1. **Check FloatingEmojiLayer component:**
    - Make sure you're on RoomPage
    - Emoji bar should be visible at bottom

2. **Check Socket.io emit:**

    ```javascript
    // In browser console
    // Should see emission of emoji events
    ```

3. **Verify multiple clients:**
    - Open room in 2+ browser tabs/windows
    - Send emoji from one tab
    - Should appear in others

### User Count Not Updating

**Error**: LiveIndicator shows wrong count or doesn't change

**Solutions**:

1. **Check Socket.io join/leave events:**
    - Open DevTools Network > WS
    - Observe WebSocket messages
    - Should see user-related events

2. **Verify LiveIndicator mounted:**
    - Component should be visible on RoomPage
    - Should show numeric count

3. **Test with multiple windows:**
    ```bash
    # Open in multiple tabs
    # Count should update as you open/close tabs
    ```

---

## 💾 Reset Everything

If nothing works, do a complete reset:

```bash
# Clear all data
rm -rf server/uploads/videos/*
rm -rf server/uploads/thumbnails/*

# Reset database
cd server && npm run seed

# Restart server
npm run dev

# In new terminal, start frontend
cd client && npm run dev
```

---

## 📞 Still Having Issues?

**Check these in order:**

1. ✅ MongoDB running? (`mongod` or service)
2. ✅ Backend server running? (`npm run dev` in server/)
3. ✅ Frontend server running? (`npm run dev` in client/)
4. ✅ Database seeded? (`npm run seed`)
5. ✅ Correct URLs? (API: 5000, Frontend: 5173)
6. ✅ Browser console clear? (No red errors in F12)
7. ✅ `.env` files created with correct values?

**If still stuck:**

- Check individual error message above
- Review [SETUP_GUIDE.md](./SETUP_GUIDE.md)
- Verify [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) for architecture understanding

---

**Remember: Most issues are one of these three:**

1. MongoDB not running
2. One of the servers not started
3. `.env` file missing or incorrect

**You've got this! 💪**

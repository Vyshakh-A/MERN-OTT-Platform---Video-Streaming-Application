# OTT Backend Server

Netflix-inspired OTT demo platform built with Node.js, Express.js, MongoDB, and JWT Authentication.

## Setup Instructions

### Prerequisites

- Node.js installed
- MongoDB running locally or cloud connection string

### Installation

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables in `.env`:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ott_platform
JWT_SECRET=your_jwt_secret_key_change_this_in_production
```

3. Start the server:

```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication

**POST /api/auth/register**

- Register a new user (default role: user)
- Body: `{ name, email, password }`
- Returns: User ID

**POST /api/auth/login**

- Login and get JWT token
- Body: `{ email, password }`
- Returns: JWT token and user info

### Videos

**GET /api/videos**

- Get all published videos (public endpoint)
- Returns: List of videos with id, title, shortDescription, thumbnail, rating, genre
- No authentication required

**GET /api/videos/:id**

- Get single published video with full metadata
- Returns: Complete video object including videoUrl
- No authentication required

**GET /api/videos/stream/:id**

- Stream the video file
- Returns: Video file stream
- No authentication required

**POST /api/videos** (Admin only)

- Create new video metadata
- Requires: Admin role + JWT token
- Body: `{ title, shortDescription, longDescription, rating, genre, thumbnail, videoUrl }`
- Returns: Created video object

**DELETE /api/videos/:id** (Admin only)

- Delete a video
- Requires: Admin role + JWT token
- Returns: Success message

**PATCH /api/videos/:id/publish** (Admin only)

- Toggle video publish status
- Requires: Admin role + JWT token
- Returns: Updated isPublished status

## Project Structure

```
/server
├── models/
│   ├── User.js        # User schema with password hashing
│   └── Video.js       # Video schema
├── controllers/
│   ├── authController.js   # Register & Login logic
│   └── videoController.js  # Video CRUD & streaming logic
├── routes/
│   ├── authRoutes.js   # Auth endpoints
│   └── videoRoutes.js  # Video endpoints
├── middleware/
│   └── authMiddleware.js   # JWT verification & role checks
├── server.js          # Express server setup
├── package.json
├── .env
└── README.md
```

## Authentication

Use JWT tokens for protected endpoints:

```
Authorization: Bearer <token>
```

## Roles

- **user**: Can view and stream published videos only
- **admin**: Can manage videos (create, delete, publish/unpublish)

## Demo Notes

- Keep it minimal and clean
- No pagination implemented
- No cloud storage (uses local file paths)
- No HLS streaming (simple HTTP streaming)
- No refresh tokens (7-day JWT expiry)

## Testing Endpoints

1. Register a user:

```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

2. Login:

```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

3. Get all published videos:

```bash
GET http://localhost:5000/api/videos
```

4. Create video (Admin only):

```bash
POST http://localhost:5000/api/videos
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "title": "Sample Video",
  "shortDescription": "A short description",
  "longDescription": "A longer description",
  "rating": "PG",
  "genre": "Action",
  "thumbnail": "/thumblines/sample.jpg",
  "videoUrl": "sample.mp4"
}
```

5. Toggle publish:

```bash
PATCH http://localhost:5000/api/videos/<video_id>/publish
Authorization: Bearer <admin_token>
```

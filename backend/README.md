# CollabSpace Backend API

A simple, clean, production-ready REST API backend for the **CollabSpace Collaborative Discussion Platform**, built with Node.js, Express.js, MongoDB (Mongoose), and JWT authentication.

---

## Architecture & Folder Structure

```text
backend/
├── src/
│   ├── config/
│   │   ├── db.js                  # MongoDB connection & graceful disconnect
│   │   └── environment.js         # Env loading & startup validation
│   ├── controllers/               # Request handlers per resource
│   │   ├── admin.controller.js
│   │   ├── auth.controller.js
│   │   ├── bookmark.controller.js
│   │   ├── comment.controller.js
│   │   ├── like.controller.js
│   │   ├── notification.controller.js
│   │   ├── post.controller.js
│   │   └── user.controller.js
│   ├── middleware/
│   │   ├── admin.middleware.js    # Role check (admin only)
│   │   ├── auth.middleware.js     # JWT verification + blacklist check
│   │   ├── error.middleware.js    # 404 + centralized error formatting
│   │   ├── rateLimit.middleware.js
│   │   ├── sanitize.middleware.js # NoSQL operator ($ / .) sanitization
│   │   └── validate.middleware.js # express-validator & ObjectId checks
│   ├── models/                    # Mongoose schemas & indexes
│   │   ├── Bookmark.js
│   │   ├── Comment.js
│   │   ├── Notification.js
│   │   ├── Post.js
│   │   ├── TokenBlacklist.js
│   │   └── User.js
│   ├── routes/                    # Express route definitions (/api/*)
│   ├── utils/                     # AppError, asyncHandler, apiResponse, pagination
│   ├── validators/                # express-validator rules
│   ├── app.js                     # Express app setup
│   └── server.js                  # Server bootstrap & graceful shutdown
├── tests/
│   ├── foundation.test.js
│   ├── auth.test.js
│   ├── api.test.js
│   └── CollabSpace.postman_collection.json
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js (`^4.21.2`)
- **Database & ODM**: MongoDB & Mongoose (`^8.9.5`)
- **Authentication**: JWT (`jsonwebtoken`) + `TokenBlacklist` TTL collection for logout
- **Password Security**: `bcrypt` (12 salt rounds)
- **Validation**: `express-validator`
- **Security**: `helmet`, `cors`, `express-rate-limit`, custom NoSQL key sanitization
- **Testing**: Jest, Supertest, Postman collection

---

## Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB**: Either a free **MongoDB Atlas** cluster or a local **MongoDB Community Server**

---

## Installation & Setup

1. **Install dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Fill in `.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/collabspace
   JWT_SECRET=replace_with_a_long_random_secret_string
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   NODE_ENV=development
   ```

   ### How to Get a MongoDB Connection String (`MONGODB_URI`)
   - **Option A – MongoDB Atlas (Cloud, Free Tier)**:
     1. Sign in at MongoDB Atlas and create a free M0 cluster.
     2. Create a database user under **Database Access** and allow your IP under **Network Access**.
     3. Click **Connect -> Drivers** and copy the `mongodb+srv://...` URI into `MONGODB_URI`.
   - **Option B – Local MongoDB**:
     1. Install MongoDB Community Server and start the `mongod` service.
     2. Set `MONGODB_URI=mongodb://127.0.0.1:27017/collabspace`.

3. **Start the server**:
   ```bash
   # Development (with nodemon)
   npm run dev

   # Production
   npm start
   ```

---

## Authentication & Logout Strategy

- **Register / Login** returns a signed JWT (`Authorization: Bearer <token>`) with expiration controlled by `JWT_EXPIRES_IN` (default `7d`).
- Each token includes a unique `jti`.
- Calling `POST /api/auth/logout` stores that `jti` in the `TokenBlacklist` collection with a MongoDB TTL index (`expiresAt`), rejecting any further requests using that token until it naturally expires.

---

## Standardized API Response Format

- **Success**:
  ```json
  {
    "success": true,
    "message": "Post created successfully",
    "data": {
      "post": {}
    }
  }
  ```
- **Error**:
  ```json
  {
    "success": false,
    "message": "Unauthorized access",
    "error": {
      "code": "UNAUTHORIZED"
    }
  }
  ```

---

## API Endpoints

### Health
- `GET /api/health` – Check API status

### Auth (`/api/auth`)
- `POST /api/auth/register` – Register a new user
- `POST /api/auth/login` – Log in and receive JWT
- `POST /api/auth/logout` – Invalidate current JWT (Auth required)
- `GET /api/auth/me` – Get authenticated user (Auth required)

### Users (`/api/users`)
- `GET /api/users/me` – Get own profile (Auth required)
- `PUT /api/users/me` – Update own profile (`username`, `fullName`, `bio`, `profilePicture`) (Auth required)
- `GET /api/users/me/bookmarks` – List bookmarked posts (Auth required)
- `GET /api/users/:id` – Get public user profile

### Posts (`/api/posts`)
- `POST /api/posts` – Create a discussion post (Auth required)
- `GET /api/posts` – List posts (`?page=1&limit=10&search=...&tag=...&author=...&sort=latest|popular|oldest`)
- `GET /api/posts/trending` – Get popular posts sorted by likes & comments
- `GET /api/posts/user/:userId` – Get posts by a specific user
- `GET /api/posts/:id` – Get a single post
- `PUT /api/posts/:id` – Update own post (Owner or Admin)
- `DELETE /api/posts/:id` – Delete own post + cascade comments/bookmarks/notifications (Owner or Admin)

### Comments & Replies (`/api/posts/:postId/comments`, `/api/comments`)
- `POST /api/posts/:postId/comments` – Add a top-level comment (Auth required)
- `GET /api/posts/:postId/comments` – Get nested comment threads for a post
- `POST /api/comments/:id/replies` – Reply to a comment (Auth required)
- `PUT /api/comments/:id` – Update own comment (Owner or Admin)
- `DELETE /api/comments/:id` – Delete comment and its nested replies (Owner or Admin)

### Likes & Bookmarks (`/api/posts/:id/...`)
- `POST /api/posts/:id/like` – Like a post (prevents duplicates) (Auth required)
- `DELETE /api/posts/:id/like` – Unlike a post (Auth required)
- `GET /api/posts/:id/like-status` – Check like status & count (Auth required)
- `POST /api/posts/:id/bookmark` – Bookmark a post (prevents duplicates) (Auth required)
- `DELETE /api/posts/:id/bookmark` – Remove a bookmark (Auth required)

### Notifications (`/api/notifications`)
- `GET /api/notifications` – Get logged-in user's notifications + `unreadCount` (Auth required)
- `PATCH /api/notifications/:id/read` – Mark one notification as read (Auth required)
- `PATCH /api/notifications/read-all` – Mark all notifications as read (Auth required)

### Admin Moderation (`/api/admin`) *(Admin role required)*
- `GET /api/admin/users` – List/search users
- `PATCH /api/admin/users/:id/status` – Activate/deactivate a user (`{ "isActive": false }`)
- `GET /api/admin/posts` – List all posts
- `DELETE /api/admin/posts/:id` – Delete any post
- `DELETE /api/admin/comments/:id` – Delete any comment & replies
- `GET /api/admin/statistics` – Platform counts and recent posts

---

## Example Requests

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "alice_dev",
    "fullName": "Alice Developer",
    "email": "alice@example.com",
    "password": "Password123"
  }'
```

### Create Post
```bash
curl -X POST http://localhost:5000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" \
  -d '{
    "title": "Best practices for REST APIs",
    "content": "Keep routes predictable and responses consistent.",
    "tags": ["backend", "nodejs"]
  }'
```

---

## Testing

1. **Automated Jest + Supertest suite**:
   ```bash
   npm test
   ```
   To run the full end-to-end MongoDB persistence suite as well, pass a test database URI:
   ```bash
   # PowerShell
   $env:TEST_MONGODB_URI="mongodb://127.0.0.1:27017/collabspace_test"; npm test
   ```

2. **Postman**:
   Import [CollabSpace.postman_collection.json](tests/CollabSpace.postman_collection.json) into Postman, set `baseUrl` (`http://localhost:5000/api`), register/login to obtain a JWT, and paste it into the `token` collection variable.

---

## Common Errors & Troubleshooting

- **`Missing required environment variable(s): MONGODB_URI, JWT_SECRET`**: Ensure `backend/.env` exists and both keys are populated.
- **CORS error from React frontend**: Set `CLIENT_URL` in `.env` to your frontend origin (e.g., `http://localhost:3000` or `http://localhost:5173`; comma-separated for multiple origins).
- **PowerShell `npm.ps1 cannot be loaded` on Windows**: Run `npm.cmd install` / `npm.cmd test` or use Command Prompt (`cmd`).

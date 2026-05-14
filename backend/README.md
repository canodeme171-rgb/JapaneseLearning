# E-Learning Backend

API server for the E-Learning system. The backend is built with Express, MongoDB/Mongoose, JWT, and Multer to manage courses, accounts, learning progress, orders, and file uploads.

## Tech Stack

- Node.js
- Express 5
- MongoDB and Mongoose
- JSON Web Token
- Multer
- bcrypt
- dotenv

## Requirements

- Node.js 18 or newer
- npm
- Local MongoDB or MongoDB Atlas

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/e_learning
JWT_SECRET=replace_with_a_strong_secret
```

If `MONGO_URI` is not provided, the server uses this default value:

```text
mongodb://127.0.0.1:27017/e_learning
```

## Development

```bash
npm run dev
```

Or:

```bash
npm start
```

The server runs by default at:

```text
http://localhost:5000
```

API root:

```text
http://localhost:5000/api
```

## Seed Data

Import sample courses:

```bash
npm run seed:courses
```

Import sample users:

```bash
npm run seed:users
```

Restore the database using the available script:

```bash
npm run restore:db
```

## Main Endpoints

```text
GET    /api/courses
GET    /api/courses/featured
GET    /api/courses/:id
POST   /api/courses
PUT    /api/courses/:id
DELETE /api/courses/:id
POST   /api/courses/:id/reviews

POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

POST   /api/users/enroll
GET    /api/users/me/learning
GET    /api/users/me/learning/:courseId
POST   /api/users/me/progress/complete
GET    /api/users/me/planner
POST   /api/users/me/planner
GET    /api/users/me/settings
PUT    /api/users/me/settings
PUT    /api/users/me/password

POST   /api/orders
GET    /api/orders/me
GET    /api/orders/admin
PATCH  /api/orders/admin/:orderId/status

GET    /api/admin/stats
GET    /api/admin/courses/stats
GET    /api/admin/users/stats
GET    /api/admin/users/:userId
```

Some endpoints require a JWT token and the correct user role. Admin routes require the `admin` role.

## File Uploads

The backend serves uploaded files publicly from:

```text
/uploads
```

Upload folders are created automatically when needed:

```text
uploads/videos
uploads/materials
uploads/payment-qrs
uploads/payment-proofs
```

Limits and accepted file types:

- Lesson videos: MP4, WEBM, OGG, MOV up to 500 MB
- Course materials: PDF, Word, Excel, PowerPoint, ZIP, text, CSV, image, or audio up to 100 MB
- Payment QR images: JPG, PNG, WEBP up to 5 MB
- Payment proofs: JPG, PNG, WEBP, PDF up to 5 MB

## Folder Structure

```text
config/       MongoDB connection
controllers/  Request logic
middleware/   Authentication and authorization
models/       Mongoose schemas
routes/       API route definitions
seed/         Data import and restore scripts
uploads/      Uploaded files
utils/        Utility functions
server.js     Server entry point
```

## Security Notes

- Do not commit the `.env` file.
- Use a strong `JWT_SECRET` in production.
- Check admin permissions before calling admin endpoints.
- In production, restrict CORS to the real frontend domain.

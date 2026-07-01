# MotoVerse Backend API

Node.js + Express + MongoDB + Cloudinary backend for the MotoVerse used bike selling platform.

## Features

- 🔐 JWT Authentication for Admin
- 📷 Cloudinary integration for multiple image uploads
- 🗄️ MongoDB database with Mongoose ODM
- 🏍️ Full CRUD operations for bikes
- 🔍 Search, filter, and pagination support

## Prerequisites

- Node.js 18+
- MongoDB database (local or Atlas)
- Cloudinary account

## Setup

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Configure Environment Variables

**CRITICAL STEP:** The server will crash if `MONGODB_URI` and `JWT_SECRET` are not defined.

Create a `.env` file in the `server` directory (one has been created for you with placeholders):

```bash
cp .env.example .env
```

Required variables:
- `MONGODB_URI` - Your MongoDB connection string
- `JWT_SECRET` - A secure secret for JWT tokens
- `CLOUDINARY_CLOUD_NAME` - Your Cloudinary cloud name
- `CLOUDINARY_API_KEY` - Your Cloudinary API key
- `CLOUDINARY_API_SECRET` - Your Cloudinary API secret

### 3. Create Admin User

Run the seed script to create the initial admin user:

```bash
node seed.js
```

Default credentials (change in .env):
- Email: admin@motoverse.com
- Password: admin123

### 4. Start the Server

Development mode (with hot reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server runs on `http://localhost:5000` by default.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Admin login |
| GET | `/api/auth/me` | Get current admin |
| POST | `/api/auth/register` | Register first admin |

### Bikes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/bikes` | Get all bikes (with filters) |
| GET | `/api/bikes/featured` | Get featured bikes |
| GET | `/api/bikes/brands` | Get all brands |
| GET | `/api/bikes/:id` | Get single bike |
| POST | `/api/bikes` | Create bike (Admin) |
| PUT | `/api/bikes/:id` | Update bike (Admin) |
| DELETE | `/api/bikes/:id` | Delete bike (Admin) |
| PATCH | `/api/bikes/:id/toggle-active` | Toggle visibility (Admin) |
| PATCH | `/api/bikes/:id/toggle-featured` | Toggle featured (Admin) |

### Query Parameters for GET /api/bikes

- `category` - Filter by category (Sport, Cruiser, Classic, etc.)
- `brand` - Filter by brand
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `condition` - Filter by condition (Excellent, Good, Fair)
- `search` - Search in name and brand
- `sort` - Sort by (price-low, price-high, year-new, rating)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 12)
- `active` - Filter by active status (true/false/all)

## Cloudinary Setup

1. Create a free account at [cloudinary.com](https://cloudinary.com)
2. Go to Dashboard and copy your credentials
3. Add them to your `.env` file

Images are automatically:
- Stored in `motoverse-bikes` folder
- Resized to 1200x800 with auto quality
- Deleted when bike is deleted

## Deployment

### Deploy to Railway/Render/Heroku

1. Push your code to GitHub
2. Connect your repository
3. Set environment variables
4. Deploy!

### Environment Variables for Production

Make sure to set:
- `MONGODB_URI` - Production MongoDB URL
- `JWT_SECRET` - Strong random secret
- `CLOUDINARY_*` - Your Cloudinary credentials
- `FRONTEND_URL` - Your frontend URL (for CORS)
- `NODE_ENV` - Set to "production"

## Connecting Frontend

Update your frontend `.env` file:

```
VITE_API_URL=http://localhost:5000/api
```

For production:
```
VITE_API_URL=https://your-backend-url.com/api
```

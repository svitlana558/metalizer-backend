# Metalizer Backend

A backend server for the Metalizer project - a metal music discovery application.

## Project Status
🚧 **In Development** - Basic API structure with MongoDB integration.

## Features
- ✅ Express.js server with CORS support
- ✅ MongoDB integration with Mongoose
- ✅ Genre management API (CRUD operations)
- ✅ Song discovery API
- ✅ Database seeding script
- 🚧 Spotify integration (planned)
- 🚧 User authentication (planned)

## Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)

## Setup Instructions

### 1. Clone and Install
```bash
git clone <repository-url>
cd web2-course-project-back-end-JordLuppens
npm install
```

### 2. Environment Configuration
Create a `.env` file in the root directory:
```env
MONGODB_URI=mongodb://localhost:27017/metalizer
PORT=5000
```

### 3. Database Setup
```bash
# Start MongoDB (if running locally)
# Then seed the database with initial genres
npm run seed
```

### 4. Start the Server
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

## API Endpoints

### Health Check
- `GET /health` - Server status

### Genres
- `GET /api/genres` - List all genres
- `GET /api/genres/:id` - Get specific genre
- `POST /api/genres` - Create new genre

### Songs
- `GET /api/random-song?genre=<name>` - Get random song by genre

## Database Models

### Genre
- `name` (String, required, unique)
- `description` (String, required)
- `createdAt` (Date, auto-generated)

### Song
- `title` (String, required)
- `artist` (String, required)
- `genre` (ObjectId, ref to Genre)
- `createdAt` (Date, auto-generated)

## Development

### Scripts
- `npm run dev` - Start development server with nodemon
- `npm run seed` - Seed database with initial data
- `npm start` - Start production server

### Project Structure
```
├── config/          # Database configuration
├── controllers/     # Business logic
├── models/          # Database schemas
├── routes/          # API endpoints
├── scripts/         # Database seeding
├── server.js        # Main server file
└── package.json     # Dependencies and scripts
```

## Next Steps
- Integrate Spotify Web API
- Add user authentication
- Implement advanced search algorithms
- Add song caching system 
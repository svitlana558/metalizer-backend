const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/database');
const genreRoutes = require('./routes/genreRoutes');
const songRoutes = require('./routes/songRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Metalizer Backend API' });
});

// Health check route
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API info route
app.get('/api', (req, res) => {
  res.json({ 
    name: 'Metalizer API',
    version: '0.1.0',
    endpoints: ['/health', '/api', '/api/genres', '/api/random-song']
  });
});

// API routes
app.use('/api/genres', genreRoutes);
app.use('/api', songRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log('📡 CORS enabled for frontend integration');
  console.log('🎵 API routes: /api/genres, /api/random-song');
  console.log('🗄️ MongoDB connection enabled');
}); 
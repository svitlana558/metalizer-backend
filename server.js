const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const connectDB = require('./config/database');
const genreRoutes = require('./routes/genreRoutes');
const songRoutes = require('./routes/songRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

app.use(cors());
app.use(express.json());

// Spotify token management - Make it globally available
global.spotifyAccessToken = '';

const fetchSpotifyAccessToken = async () => {
  try {
        console.log('Fetching Spotify access token...');
        console.log('Client ID:', process.env.SPOTIFY_CLIENT_ID ? '✅ Set' : '❌ Missing');
        console.log('Client Secret:', process.env.SPOTIFY_CLIENT_SECRET ? '✅ Set' : '❌ Missing');
        
    const response = await axios.post(
      'https://accounts.spotify.com/api/token',
      new URLSearchParams({
        grant_type: 'client_credentials',
      }),
      {
        headers: {
          Authorization: `Basic ${Buffer.from(
            `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
          ).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

        global.spotifyAccessToken = response.data.access_token;
        process.env.SPOTIFY_ACCESS_TOKEN = global.spotifyAccessToken;
        console.log('✅ Spotify Access Token fetched successfully');
        console.log('Token length:', global.spotifyAccessToken.length);
        console.log('Token preview:', global.spotifyAccessToken.substring(0, 20) + '...');
  } catch (error) {
        console.error('❌ Error fetching Spotify Access Token:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
  }
};

// Fetch initial token and refresh every hour
fetchSpotifyAccessToken();
setInterval(fetchSpotifyAccessToken, 3600 * 1000);

// Routes
app.use('/api/genres', genreRoutes);
app.use('/api', songRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log('📡 Spotify integration:', global.spotifyAccessToken ? '✅ Ready' : '❌ No token');
});

const Song = require('../models/Song');
const Genre = require('../models/Genre');

// Get random song by genre
exports.getRandomSong = async (req, res) => {
    try {
        const { genre } = req.query;
        
        // Validation
        if (!genre) {
            return res.status(400).json({ 
                error: 'Genre parameter is required',
                example: '/api/random-song?genre=Heavy%20Metal'
            });
        }

        if (typeof genre !== 'string' || genre.trim().length === 0) {
            return res.status(400).json({ error: 'Genre must be a non-empty string' });
        }

        // Find genre in database
        const genreDoc = await Genre.findOne({ 
            name: { $regex: new RegExp(`^${genre.trim()}$`, 'i') }
        });
        
        if (!genreDoc) {
            return res.status(404).json({ 
                error: 'Genre not found',
                received: genre,
                suggestion: 'Check available genres at /api/genres'
            });
        }

        // Find a random song for this genre
        const song = await Song.findOne({ genre: genreDoc._id });
        
        if (!song) {
            return res.status(404).json({ 
                error: 'No songs found for this genre',
                suggestion: 'Try adding some songs first'
            });
        }

        res.json({
            title: song.title,
            artist: song.artist,
            genre: genreDoc.name,
            message: 'Song found successfully!'
        });

    } catch (error) {
        console.error('Error fetching song:', error.message);
        res.status(500).json({ 
            error: 'Failed to fetch song',
            details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
}; 
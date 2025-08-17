const Song = require('../models/Song');
const Genre = require('../models/Genre');

// Get random song by genre
exports.getRandomSong = async (req, res) => {
    try {
        const { genre } = req.query;
        
        if (!genre) {
            return res.status(400).json({ error: 'Genre is required' });
        }
        
        // Find genre in database
        const genreDoc = await Genre.findOne({ name: genre });
        if (!genreDoc) {
            return res.status(400).json({ error: 'Genre not found' });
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
            genre: genreDoc.name
        });

    } catch (error) {
        console.error('Error fetching song:', error.message);
        res.status(500).json({ error: 'Failed to fetch song' });
    }
}; 
const Genre = require('../models/Genre');

// Get all genres
exports.getGenres = async (req, res) => {
    try {
        const genres = await Genre.find().sort({ name: 1 });
        res.json(genres);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch genres' });
    }
};

// Get genre by ID
exports.getGenreById = async (req, res) => {
    try {
        const genre = await Genre.findById(req.params.id);
        if (!genre) {
            return res.status(404).json({ error: 'Genre not found' });
        }
        res.json(genre);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch genre' });
    }
};

// Create new genre
exports.createGenre = async (req, res) => {
    try {
        const { name, description } = req.body;
        
        if (!name || !description) {
            return res.status(400).json({ error: 'Name and description are required' });
        }

        const existingGenre = await Genre.findOne({ name });
        if (existingGenre) {
            return res.status(400).json({ error: 'Genre already exists' });
        }

        const genre = new Genre({ name, description });
        await genre.save();
        
        res.status(201).json(genre);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create genre' });
    }
}; 
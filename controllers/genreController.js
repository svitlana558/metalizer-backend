const Genre = require('../models/Genre');

// Get all genres
exports.getGenres = async (req, res) => {
    try {
        const genres = await Genre.find().sort({ name: 1 });
        res.json(genres);
    } catch (error) {
        console.error('Error fetching genres:', error);
        res.status(500).json({ error: 'Failed to fetch genres' });
    }
};

// Get genre by ID
exports.getGenreById = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!id) {
            return res.status(400).json({ error: 'Genre ID is required' });
        }

        const genre = await Genre.findById(id);
        if (!genre) {
            return res.status(404).json({ error: 'Genre not found' });
        }
        res.json(genre);
    } catch (error) {
        console.error('Error fetching genre:', error);
        if (error.kind === 'ObjectId') {
            return res.status(400).json({ error: 'Invalid genre ID format' });
        }
        res.status(500).json({ error: 'Failed to fetch genre' });
    }
};

// Create new genre
exports.createGenre = async (req, res) => {
    try {
        const { name, description } = req.body;
        
        // Validation
        if (!name || !description) {
            return res.status(400).json({ 
                error: 'Name and description are required',
                received: { name: !!name, description: !!description }
            });
        }

        if (name.length < 2) {
            return res.status(400).json({ error: 'Genre name must be at least 2 characters long' });
        }

        if (description.length < 10) {
            return res.status(400).json({ error: 'Description must be at least 10 characters long' });
        }

        const existingGenre = await Genre.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
        if (existingGenre) {
            return res.status(400).json({ error: 'Genre already exists' });
        }

        const genre = new Genre({ name, description });
        await genre.save();
        
        res.status(201).json({
            message: 'Genre created successfully',
            genre
        });
    } catch (error) {
        console.error('Error creating genre:', error);
        if (error.code === 11000) {
            return res.status(400).json({ error: 'Genre name must be unique' });
        }
        res.status(500).json({ error: 'Failed to create genre' });
    }
}; 
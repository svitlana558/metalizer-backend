const Genre = require('../models/Genre');

// Get all genres (READ)
exports.getGenres = async (req, res) => {
    try {
        // Check for easter egg header
        if (req.headers['x-metal-power'] === 'possessed') {
            const specialGenre = await Genre.findSpecial();
            return res.json(specialGenre);
        }

        const genres = await Genre.find({ isActive: true }).select('name description');
        res.json(genres);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch genres' });
    }
};

// Get single genre by ID (READ)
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

// Create new genre (CREATE)
exports.createGenre = async (req, res) => {
    try {
        const { name, description, spotifyTags } = req.body;
        
        // Validation
        if (!name || !description) {
            return res.status(400).json({ 
                error: 'Name and description are required' 
            });
        }

        // Check if genre already exists
        const existingGenre = await Genre.findOne({ name: name });
        if (existingGenre) {
            return res.status(400).json({ 
                error: 'Genre with this name already exists' 
            });
        }

        const newGenre = new Genre({
            name,
            description,
            spotifyTags: spotifyTags || [],
            isActive: true
        });

        const savedGenre = await newGenre.save();
        res.status(201).json({
            message: 'Genre created successfully',
            genre: savedGenre
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create genre' });
    }
};

// Update genre (UPDATE)
exports.updateGenre = async (req, res) => {
    try {
        const { name, description, spotifyTags, isActive } = req.body;
        const updateData = {};
        
        if (name !== undefined) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (spotifyTags !== undefined) updateData.spotifyTags = spotifyTags;
        if (isActive !== undefined) updateData.isActive = isActive;

        const updatedGenre = await Genre.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedGenre) {
            return res.status(404).json({ error: 'Genre not found' });
        }

        res.json({
            message: 'Genre updated successfully',
            genre: updatedGenre
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update genre' });
    }
};

// Delete genre (DELETE)
exports.deleteGenre = async (req, res) => {
    try {
        const genre = await Genre.findById(req.params.id);
        if (!genre) {
            return res.status(404).json({ error: 'Genre not found' });
        }

        // Soft delete - set isActive to false instead of removing
        genre.isActive = false;
        await genre.save();

        res.json({ 
            message: 'Genre deleted successfully',
            genre: { id: genre._id, name: genre.name }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete genre' });
    }
};

// Get all genres including inactive ones (for admin)
exports.getAllGenresAdmin = async (req, res) => {
    try {
        const genres = await Genre.find({}).select('name description isActive createdAt');
        res.json(genres);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch genres' });
    }
};

// Restore deleted genre
exports.restoreGenre = async (req, res) => {
    try {
        const genre = await Genre.findById(req.params.id);
        if (!genre) {
            return res.status(404).json({ error: 'Genre not found' });
        }

        genre.isActive = true;
        await genre.save();

        res.json({
            message: 'Genre restored successfully',
            genre: { id: genre._id, name: genre.name, isActive: genre.isActive }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to restore genre' });
    }
};

// Permanent delete genre (cannot be restored)
exports.permanentDeleteGenre = async (req, res) => {
    try {
        const genre = await Genre.findById(req.params.id);
        if (!genre) {
            return res.status(404).json({ error: 'Genre not found' });
        }

        // Permanently remove the genre from database
        await Genre.findByIdAndDelete(req.params.id);

        res.json({ 
            message: 'Genre permanently deleted successfully',
            genre: { id: genre._id, name: genre.name }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to permanently delete genre' });
    }
}; 
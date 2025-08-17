const express = require('express');
const router = express.Router();
const genreController = require('../controllers/genreController');

// Public routes (READ)
router.get('/', genreController.getGenres);
router.get('/:id', genreController.getGenreById);

// Admin routes (CREATE)
router.post('/', genreController.createGenre);

module.exports = router; 
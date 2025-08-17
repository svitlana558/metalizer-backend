const express = require('express');
const router = express.Router();
const genreController = require('../controllers/genreController');

// Public routes (READ)
router.get('/', genreController.getGenres);
router.get('/:id', genreController.getGenreById);

// Admin routes (CREATE, UPDATE, DELETE)
router.post('/', genreController.createGenre);
router.put('/:id', genreController.updateGenre);
router.delete('/:id', genreController.deleteGenre);

// Admin management routes
router.get('/admin/all', genreController.getAllGenresAdmin);
router.put('/:id/restore', genreController.restoreGenre);
router.delete('/:id/permanent', genreController.permanentDeleteGenre);

module.exports = router; 
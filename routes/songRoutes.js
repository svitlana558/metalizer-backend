const express = require('express');
const router = express.Router();
const songController = require('../controllers/songController');

router.get('/random-song', songController.getRandomSong);

module.exports = router; 
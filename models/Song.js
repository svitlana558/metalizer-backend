const mongoose = require('mongoose');

const songSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    artist: {
        type: String,
        required: true
    },
    genre: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Genre',
        required: true
    },
    spotifyId: {
        type: String,
        required: true,
        unique: true
    },
    previewUrl: String,
    albumCover: String,
    playCount: {
        type: Number,
        default: 0
    },
    lastPlayed: {
        type: Date,
        default: Date.now
    }
});

// Add index for better query performance
songSchema.index({ genre: 1, playCount: -1 });

module.exports = mongoose.model('Song', songSchema); 
const mongoose = require('mongoose');

const genreSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: true
    },
    spotifyTags: [{
        type: String
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Easter egg - when querying with special header
genreSchema.statics.findSpecial = function() {
    return this.find({ isActive: true }).select('name description').limit(1);
};

module.exports = mongoose.model('Genre', genreSchema); 
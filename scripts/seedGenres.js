require('dotenv').config();
const mongoose = require('mongoose');
const Genre = require('../models/Genre');
const connectDB = require('../config/database');

const genres = [
    { name: "Heavy Metal", description: "The foundation of all metal subgenres, characterized by powerful guitar riffs and strong rhythms." },
    { name: "Black Metal", description: "Dark, atmospheric sound with high-pitched shrieking vocals and themes of darkness." },
    { name: "Death Metal", description: "Heavily distorted guitars, deep growling vocals, and complex song structures." },
    { name: "Power Metal", description: "Fast tempos, high-pitched vocals, and fantasy-themed lyrics with epic storytelling." },
    { name: "Thrash Metal", description: "Fast tempos, aggressive riffs, and shouted vocals combining punk speed with metal heaviness." }
];

const seedGenres = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('✅ Connected to MongoDB');
        
        // Clear existing genres
        await Genre.deleteMany({});
        console.log('🗑️ Cleared existing genres');
        
        // Insert new genres
        const result = await Genre.insertMany(genres);
        console.log(`✅ Successfully seeded ${result.length} genres`);

        // Display all genres
        console.log('\n📋 All Genres Added:');
        result.forEach((genre, index) => {
            console.log(`${index + 1}. ${genre.name}`);
        });
        
        console.log('\n🎉 Database seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

seedGenres(); 
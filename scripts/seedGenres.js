require('dotenv').config(); // Load .env from current directory
const mongoose = require('mongoose');
const Genre = require('../models/Genre');
const connectDB = require('../config/database');

const genres = [
    // Reordered to match XD Design exactly
    { name: "Avant-Garde Metal", description: "Avant-garde metal is an experimental subgenre that blends unconventional elements: jazz, classical, electronic—with metal, often defying traditional song structures. Emerging in the late 1980s, it pushes boundaries and challenges conventional metal norms.", spotifyTags: ["avant-garde metal", "experimental metal"] },
    { name: "Black Metal", description: "Black metal is characterized by its dark, atmospheric sound, high-pitched shrieking vocals, and themes of darkness, nature, and anti-religious sentiment. It emerged in the early 1980s and has influenced countless subgenres.", spotifyTags: ["black metal", "atmospheric black metal"] },
    { name: "Christian Metal", description: "Christian metal combines heavy metal music with Christian lyrics and themes. It emerged in the 1980s as a way for Christian musicians to express their faith through aggressive music while maintaining positive messages.", spotifyTags: ["christian metal", "white metal"] },
    { name: "Death Metal", description: "Death metal features heavily distorted guitars, deep growling vocals, and complex song structures. It emerged in the mid-1980s and is known for its technical complexity and dark lyrical themes.", spotifyTags: ["death metal", "technical death metal"] },
    { name: "Doom Metal", description: "Doom metal is characterized by slow tempos, heavy riffs, and dark, melancholic atmospheres. It emphasizes mood and atmosphere over speed, creating a sense of despair and hopelessness.", spotifyTags: ["doom metal", "stoner doom"] },
    { name: "Folk Metal", description: "Folk metal combines heavy metal with traditional folk music elements, often incorporating instruments like violins, flutes, and accordions. It celebrates cultural heritage and mythology through powerful metal arrangements.", spotifyTags: ["folk metal", "celtic metal"] },
    { name: "Glam Metal", description: "Glam metal emerged in the 1980s, characterized by flashy costumes, makeup, and anthemic songs. It combines hard rock with pop sensibilities, creating accessible yet powerful music with memorable hooks.", spotifyTags: ["glam metal", "hair metal"] },
    { name: "Gothic Metal", description: "Gothic metal combines the heaviness of metal with dark, romantic atmospheres and often features both male and female vocals. It creates a mysterious, melancholic mood through atmospheric keyboards and melodic guitar work.", spotifyTags: ["gothic metal", "dark metal"] },
    { name: "Grindcore", description: "Grindcore is an extreme form of metal characterized by very short songs, blast beats, and harsh vocals. It emerged in the mid-1980s and pushes the boundaries of speed and intensity in metal music.", spotifyTags: ["grindcore", "extreme metal"] },
    { name: "Groove Metal", description: "Groove metal emphasizes rhythm and groove over speed, featuring mid-tempo riffs and strong bass lines. It emerged in the 1990s and focuses on creating infectious, head-banging rhythms.", spotifyTags: ["groove metal", "nu groove"] },
    { name: "Industrial Metal", description: "Industrial metal combines heavy metal with industrial music elements, often featuring electronic sounds, samples, and mechanical rhythms. It creates a futuristic, dystopian atmosphere through its unique sound palette.", spotifyTags: ["industrial metal", "industrial"] },
    { name: "Melodic Death Metal", description: "Melodic death metal combines the aggression of death metal with melodic guitar leads and harmonies. It emerged in the early 1990s and balances brutality with musical sophistication and memorable melodies.", spotifyTags: ["melodic death metal", "melodeath"] },
    { name: "Metalcore", description: "Metalcore combines metal with hardcore punk elements, featuring breakdowns, screamed vocals, and melodic choruses. It emerged in the 1990s and has become one of the most popular metal subgenres.", spotifyTags: ["metalcore", "melodic metalcore"] },
    { name: "Nu Metal", description: "Nu metal emerged in the 1990s, combining metal with hip-hop, alternative rock, and electronic elements. It features downtuned guitars, rap vocals, and experimental song structures that broke traditional metal boundaries.", spotifyTags: ["nu metal", "new metal"] },
    { name: "Power Metal", description: "Power metal is characterized by fast tempos, high-pitched vocals, and fantasy-themed lyrics. It emphasizes melody and technical skill, often featuring epic storytelling and uplifting, anthemic choruses.", spotifyTags: ["power metal", "symphonic power metal"] },
    { name: "Progressive Metal", description: "Progressive metal combines metal with progressive rock elements, featuring complex time signatures, extended compositions, and technical virtuosity. It pushes musical boundaries through innovative song structures and instrumental complexity.", spotifyTags: ["progressive metal", "prog metal"] },
    { name: "Sludge Metal", description: "Sludge metal combines doom metal with hardcore punk, featuring slow, heavy riffs and harsh vocals. It creates a dirty, oppressive atmosphere through its raw, unpolished sound and aggressive approach.", spotifyTags: ["sludge metal", "sludge"] },
    { name: "Speed Metal", description: "Speed metal is characterized by fast tempos and technical guitar work, bridging the gap between traditional heavy metal and thrash metal. It emphasizes speed and precision while maintaining melodic elements.", spotifyTags: ["speed metal", "fast metal"] },
    { name: "Symphonic Metal", description: "Symphonic metal combines metal with orchestral and classical music elements, often featuring operatic vocals and symphonic arrangements. It creates grand, epic soundscapes that blend classical sophistication with metal power.", spotifyTags: ["symphonic metal", "orchestral metal"] },
    { name: "Thrash Metal", description: "Thrash metal is characterized by fast tempos, aggressive riffs, and shouted vocals. It emerged in the early 1980s and combines the speed of punk with the heaviness of metal, creating an intense, energetic sound.", spotifyTags: ["thrash metal", "bay area thrash"] },
    // Additional genres to match the full list
    { name: "Heavy Metal", description: "Heavy metal is the foundation of all metal subgenres, characterized by powerful guitar riffs, strong rhythms, and soaring vocals. It emerged in the late 1960s and early 1970s, setting the standard for all metal music to follow.", spotifyTags: ["heavy metal", "classic metal"] },
    { name: "Melodic Metal", description: "Melodic metal emphasizes melody and harmony over aggression, featuring clean vocals and memorable guitar melodies. It creates accessible yet powerful music that appeals to both metal and rock fans.", spotifyTags: ["melodic metal", "melodic death metal"] },
    { name: "Technical Death Metal", description: "Technical death metal combines the brutality of death metal with complex musical structures and virtuosic instrumental performances. It pushes the boundaries of technical skill and musical complexity in extreme metal.", spotifyTags: ["technical death metal", "tech death"] },
    { name: "Math Metal", description: "Math metal features complex, irregular time signatures and rhythmic patterns that challenge traditional musical conventions. It creates intellectually stimulating music through its mathematical approach to composition and rhythm.", spotifyTags: ["math metal", "mathcore"] }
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
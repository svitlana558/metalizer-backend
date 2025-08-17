const Song = require('../models/Song');
const Genre = require('../models/Genre');
const axios = require('axios');

// Get random song by genre
exports.getRandomSong = async (req, res) => {
    try {
        const { genre } = req.query;
        
        if (!genre) {
            return res.status(400).json({ error: 'Genre is required' });
        }
        
        // Check if Spotify token is available
        if (!global.spotifyAccessToken) {
            console.error('❌ No Spotify access token available');
            return res.status(500).json({ error: 'Spotify service unavailable' });
        }
        
        // Find genre in database
        const genreDoc = await Genre.findOne({ 
            name: genre,
            isActive: true 
        });

        if (!genreDoc) {
            return res.status(400).json({ error: 'Genre not found' });
        }

        // Enhanced search strategies with multiple fallbacks
        const searchStrategies = [
            // Strategy 1: Search popular playlists (highest preview rate)
            async () => {
                console.log('🎯 Strategy 1: Searching popular playlists...');
                try {
                    const response = await axios.get('https://api.spotify.com/v1/search', {
                        headers: { Authorization: `Bearer ${global.spotifyAccessToken}` },
                        params: {
                            q: `${genreDoc.name} metal`,
                            type: 'playlist',
                            limit: 20,
                            market: 'US'
                        }
                    });
                    
                    const playlists = response?.data?.playlists?.items || [];
                    if (playlists.length === 0) {
                        console.log('📊 No playlists found');
                        return null;
                    }
                    
                    // Debug: Log the first playlist structure
                    console.log('🔍 First playlist structure:', JSON.stringify(playlists[0], null, 2));
                    
                    // Get tracks from the most popular playlist with proper null checking
                    const topPlaylist = playlists[0];
                    if (!topPlaylist || !topPlaylist.id) {
                        console.log('❌ Top playlist is null or missing ID');
                        // Try to find a valid playlist
                        const validPlaylist = playlists.find(p => p && p.id);
                        if (!validPlaylist) {
                            console.log('❌ No valid playlists found');
                            return null;
                        }
                        console.log(`🎵 Using fallback playlist: "${validPlaylist.name}" (ID: ${validPlaylist.id})`);
                        const tracksResponse = await axios.get(`https://api.spotify.com/v1/playlists/${validPlaylist.id}/tracks`, {
                            headers: { Authorization: `Bearer ${global.spotifyAccessToken}` },
                            params: { limit: 50, market: 'US' }
                        });
                        
                        const tracks = tracksResponse?.data?.items?.map(item => item.track).filter(t => t) || [];
                        const playable = tracks.filter(t => Boolean(t.preview_url));
                        console.log(`📊 Found ${playable.length} playable tracks from fallback playlist (total: ${tracks.length})`);
                        return playable.length > 0 ? playable : null;
                    }
                    
                    console.log(`🎵 Found playlist: "${topPlaylist.name}" (ID: ${topPlaylist.id})`);
                    
                    const tracksResponse = await axios.get(`https://api.spotify.com/v1/playlists/${topPlaylist.id}/tracks`, {
                        headers: { Authorization: `Bearer ${global.spotifyAccessToken}` },
                        params: { limit: 50, market: 'US' }
                    });
                    
                    const tracks = tracksResponse?.data?.items?.map(item => item.track).filter(t => t) || [];
                    const playable = tracks.filter(t => Boolean(t.preview_url));
                    console.log(`📊 Found ${playable.length} playable tracks from playlist (total: ${tracks.length})`);
                    return playable.length > 0 ? playable : null;
                } catch (error) {
                    console.error('❌ Playlist search failed:', error.message);
                    return null;
                }
            },
            
            // Strategy 2: Search for featured/radio tracks with broader terms
            async () => {
                console.log('🎯 Strategy 2: Searching featured/radio tracks...');
        try {
            const response = await axios.get('https://api.spotify.com/v1/search', {
                        headers: { Authorization: `Bearer ${global.spotifyAccessToken}` },
                        params: {
                            q: `${genreDoc.name} radio edit`,
                            type: 'track',
                            limit: 50,
                            market: 'US',
                            include_external: 'audio'
                        }
                    });
                    
                    const tracks = response?.data?.tracks?.items || [];
                    const playable = tracks.filter(t => Boolean(t.preview_url));
                    console.log(`📊 Found ${playable.length} playable radio tracks (total: ${tracks.length})`);
                    return playable.length > 0 ? playable : null;
                } catch (error) {
                    console.error('❌ Radio track search failed:', error.message);
                    return null;
                }
            },
            
            // Strategy 3: Search with "preview" keyword and broader terms
            async () => {
                console.log('🎯 Strategy 3: Searching with "preview" keyword...');
                try {
                    const response = await axios.get('https://api.spotify.com/v1/search', {
                        headers: { Authorization: `Bearer ${global.spotifyAccessToken}` },
                params: {
                            q: `${genreDoc.name} preview`,
                    type: 'track',
                            limit: 50,
                            market: 'US',
                            include_external: 'audio'
                        }
                    });
                    
                    const tracks = response?.data?.tracks?.items || [];
                    const playable = tracks.filter(t => Boolean(t.preview_url));
                    console.log(`📊 Found ${playable.length} playable preview tracks (total: ${tracks.length})`);
                    return playable.length > 0 ? playable : null;
                } catch (error) {
                    console.error('❌ Preview keyword search failed:', error.message);
                    return null;
                }
            },
            
            // Strategy 4: Search popular artists in the genre with broader queries
            async () => {
                console.log('🎯 Strategy 4: Searching popular artists...');
                try {
                    const response = await axios.get('https://api.spotify.com/v1/search', {
                        headers: { Authorization: `Bearer ${global.spotifyAccessToken}` },
                        params: {
                            q: `${genreDoc.name} artist:Metallica OR artist:Iron Maiden OR artist:Judas Priest OR artist:Black Sabbath`,
                            type: 'track',
                            limit: 50,
                            market: 'US',
                            include_external: 'audio'
                        }
                    });
                    
                    const tracks = response?.data?.tracks?.items || [];
                    const playable = tracks.filter(t => Boolean(t.preview_url));
                    console.log(`📊 Found ${playable.length} playable popular artist tracks (total: ${tracks.length})`);
                    return playable.length > 0 ? playable : null;
                } catch (error) {
                    console.error('❌ Popular artist search failed:', error.message);
                    return null;
                }
            },
            
            // Strategy 5: Traditional search with multiple queries and broader terms
            async () => {
                console.log('🎯 Strategy 5: Traditional search with fallbacks...');
                const queries = [
                    `${genreDoc.name} metal`,
                    `${genreDoc.name}`,
                    `metal ${genreDoc.name}`,
                    `${genreDoc.name} rock`,
                    ...(genreDoc.spotifyTags || [])
                ];
                
                for (const query of queries) {
                    try {
                        const response = await axios.get('https://api.spotify.com/v1/search', {
                            headers: { Authorization: `Bearer ${global.spotifyAccessToken}` },
                            params: {
                                q: query,
                                type: 'track',
                                limit: 50,
                                market: 'US',
                                include_external: 'audio'
                            }
                        });
                        
                        const tracks = response?.data?.tracks?.items || [];
                        const playable = tracks.filter(t => Boolean(t.preview_url));
                        if (playable.length > 0) {
                            console.log(`📊 Found ${playable.length} playable tracks for "${query}" (total: ${tracks.length})`);
                            return playable;
                        }
                    } catch (error) {
                        console.error(`❌ Search failed for "${query}":`, error.message);
                    }
                }
                return null;
            },
            
            // Strategy 6: Search for "live" or "acoustic" versions (often have previews)
            async () => {
                console.log('🎯 Strategy 6: Searching live/acoustic versions...');
                try {
                    const response = await axios.get('https://api.spotify.com/v1/search', {
                        headers: { Authorization: `Bearer ${global.spotifyAccessToken}` },
                        params: {
                            q: `${genreDoc.name} live OR acoustic`,
                            type: 'track',
                            limit: 50,
                            market: 'US',
                            include_external: 'audio'
                        }
                    });
                    
                    const tracks = response?.data?.tracks?.items || [];
                    const playable = tracks.filter(t => Boolean(t.preview_url));
                    console.log(`📊 Found ${playable.length} playable live/acoustic tracks (total: ${tracks.length})`);
                    return playable.length > 0 ? playable : null;
                } catch (error) {
                    console.error('❌ Live/acoustic search failed:', error.message);
                    return null;
                }
            },
            
            // Strategy 7: Aggressive search - find ANY tracks and filter later
            async () => {
                console.log('🎯 Strategy 7: Aggressive search for ANY tracks...');
                try {
                    // Use a more specific query to avoid 400 errors
                    const response = await axios.get('https://api.spotify.com/v1/search', {
                        headers: { Authorization: `Bearer ${global.spotifyAccessToken}` },
                        params: {
                            q: `${genreDoc.name} metal`, // More specific than just genre name
                            type: 'track',
                            limit: 50, // Reduced from 100 to avoid rate limits
                            market: 'US',
                            include_external: 'audio'
                        }
                    });
                    
                    const tracks = response?.data?.tracks?.items || [];
                    const playable = tracks.filter(t => Boolean(t.preview_url));
                    console.log(`📊 Found ${playable.length} playable tracks out of ${tracks.length} total tracks`);
                    
                    if (playable.length > 0) {
                        return playable;
                    }
                    
                    // If no preview URLs, return tracks without previews as fallback
                    if (tracks.length > 0) {
                        console.log(`⚠️ No preview URLs found, but returning ${tracks.length} tracks without previews`);
                        return tracks.map(track => ({
                            ...track,
                            preview_url: null, // Explicitly mark as no preview
                            noPreview: true
                        }));
                    }
                    
                    return null;
                } catch (error) {
                    console.error('❌ Aggressive search failed:', error.message);
                    if (error.response) {
                        console.error('🔍 Response status:', error.response.status);
                        console.error('🔍 Response data:', error.response.data);
                    }
                    return null;
                }
            },
            
            // Strategy 8: Ultimate fallback - search for ANY metal tracks
            async () => {
                console.log('🎯 Strategy 8: Ultimate fallback - ANY metal tracks...');
                try {
                    const response = await axios.get('https://api.spotify.com/v1/search', {
                        headers: { Authorization: `Bearer ${global.spotifyAccessToken}` },
                        params: {
                            q: 'metal', // Very broad search
                            type: 'track',
                            limit: 20,
                            market: 'US'
                        }
                    });
                    
                    const tracks = response?.data?.tracks?.items || [];
                    if (tracks.length > 0) {
                        console.log(`📊 Ultimate fallback: Found ${tracks.length} metal tracks (no preview guarantee)`);
                        return tracks.map(track => ({
                            ...track,
                            preview_url: null,
                            noPreview: true,
                            fallback: true
                        }));
                    }
                    
                    return null;
                } catch (error) {
                    console.error('❌ Ultimate fallback failed:', error.message);
                    return null;
                }
            }
        ];

        // Try each strategy until we find playable tracks
        let tracks = null;
        for (let i = 0; i < searchStrategies.length; i++) {
            console.log(`\n🔄 Attempting Strategy ${i + 1}/${searchStrategies.length}...`);
            tracks = await searchStrategies[i]();
            if (tracks && tracks.length > 0) {
                console.log(`✅ Strategy ${i + 1} successful! Found ${tracks.length} tracks`);
                break;
            }
        }

        if (!tracks || tracks.length === 0) {
            // Final fallback: cached songs in DB with previewUrl
            console.log('🔄 Final fallback: Checking cached songs...');
            const cachedSong = await Song.findOne({
                genre: genreDoc._id,
                previewUrl: { $exists: true, $ne: '' }
            }).sort({ playCount: 1 });

            if (!cachedSong) {
                return res.status(404).json({ 
                    error: 'No playable songs found for this genre. Try a different genre or check back later.',
                    suggestion: 'Some metal subgenres have limited preview availability on Spotify.',
                    genre: genreDoc.name,
                    searchAttempts: searchStrategies.length
                });
            }

            return res.json({
                title: cachedSong.title,
                artist: cachedSong.artist,
                albumCover: cachedSong.albumCover,
                previewUrl: cachedSong.previewUrl,
            });
        }

        // Select a random track from the found tracks
        const randomSong = tracks[Math.floor(Math.random() * tracks.length)];
        console.log(`🎵 Selected track: "${randomSong.name}" by ${randomSong.artists?.[0]?.name}`);
        console.log(`🔗 Preview URL: ${randomSong.preview_url ? '✅ Available' : '❌ Not available'}`);

        // Check if this track has no preview (from Strategy 7 or 8)
        if (randomSong.noPreview) {
            console.log(`⚠️ Track has no preview URL - providing track info only`);
            const message = randomSong.fallback 
                ? 'Track found from fallback search. No preview available - this is common with metal music on Spotify.'
                : 'Track found but no preview available. This is common with metal music on Spotify.';
            
            return res.json({
                title: randomSong.name,
                artist: randomSong.artists?.[0]?.name || 'Unknown Artist',
                albumCover: randomSong.album?.images?.[0]?.url || '',
                previewUrl: null,
                message: message,
                suggestion: 'Try searching for different genres or check back later for preview availability.',
                fallback: randomSong.fallback || false
            });
        }

        // Save or update song in database
        const song = await Song.findOneAndUpdate(
            { spotifyId: randomSong.id },
            {
                title: randomSong.name,
                artist: randomSong.artists?.[0]?.name || 'Unknown Artist',
                genre: genreDoc._id,
                albumCover: randomSong.album?.images?.[0]?.url || '',
                previewUrl: randomSong.preview_url || '',
                $inc: { playCount: 1 },
                lastPlayed: new Date()
            },
            { upsert: true, new: true }
        );

        return res.json({
            title: song.title,
            artist: song.artist,
            albumCover: song.albumCover,
            previewUrl: song.previewUrl,
        });

    } catch (error) {
        console.error('❌ Error fetching song:', error.message);
        res.status(500).json({ error: 'Failed to fetch song' });
    }
}; 
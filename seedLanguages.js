import mongoose from 'mongoose';
import dotenv from 'dotenv';
import axios from 'axios';
import Song from './models/Song.js';
import Playlist from './models/Playlist.js';

dotenv.config();

// We map languages to specific search terms to fetch somewhat relevant music.
// The iTunes API limits to 200 per request, so we do multiple queries per language if we need to reliably get ~500 items,
// or we make do with a slightly lower number if the API runs out of unique tracks. 
// We'll use an array of search terms per language to hit around ~500 total unique songs per language.
const languagesToFetch = {
    'Telugu': ['Telugu song', 'Tollywood', 'DSP telugu', 'Thaman S', 'Anirudh Ravichander telugu', 'Sid Sriram', 'Shreya Ghoshal telugu', 'Mani Sharma'],
    'Hindi': ['Hindi song', 'Bollywood', 'Arijit Singh', 'Neha Kakkar', 'Badshah hindi', 'A.R. Rahman hindi', 'Shreya Ghoshal hindi', 'Sonu Nigam'],
    'Tamil': ['Tamil song', 'Kollywood', 'Anirudh Ravichander', 'A.R. Rahman tamil', 'Yuvan Shankar Raja', 'Sid Sriram tamil', 'Harris Jayaraj', 'Ilayaraja'],
    'Kannada': ['Kannada song', 'Sandalwood', 'Vijay Prakash', 'Puneeth Rajkumar', 'Armaan Malik kannada', 'Sonu Nigam kannada', 'Sanjith Hegde', 'Arjun Janya'],
    'English': ['Pop', 'Rock', 'Taylor Swift', 'Drake', 'The Weeknd', 'Ed Sheeran', 'Dua Lipa', 'Imagine Dragons', 'Billie Eilish', 'Eminem']
};

const DUMMY_PLAYLIST_IMAGES = [
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=500',
    'https://images.unsplash.com/photo-1458560871784-56d23406c091?q=80&w=500',
    'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=500',
    'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=500',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=500',
    'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=500',
    'https://images.unsplash.com/photo-1619983081563-430f63602796?q=80&w=500',
    'https://images.unsplash.com/photo-1542204165-65bf26472b9b?q=80&w=500',
    'https://images.unsplash.com/photo-1493225457124-a1a2a5956093?q=80&w=500'
];

async function fetchFromITunes(term) {
    try {
        console.log(`Fetching from iTunes for term: ${term}...`);
        // We use media=music, limit=200
        const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&limit=200`;
        const res = await axios.get(url);
        return res.data.results || [];
    } catch (e) {
        console.error(`Error fetching for ${term}:`, e.message);
        return [];
    }
}

// Array of reliable full-length non-copyrighted MP3s (Pixabay/FreeMusic)
const FULL_LENGTH_TRACKS = [
    { url: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3', duration: 164 }, // chill abstract
    { url: 'https://cdn.pixabay.com/download/audio/2022/10/25/audio_22822ca4a3.mp3', duration: 138 }, // ambient piano
    { url: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_472bfa045b.mp3', duration: 153 }, // relaxing acoustic
    { url: 'https://cdn.pixabay.com/download/audio/2022/11/22/audio_7acb8c9c0b.mp3', duration: 125 }, // inspiring cinematic
    { url: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3', duration: 142 }  // upbeat pop
];

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected. Wiping existing data...');

        try {
            await Song.collection.drop();
        } catch (e) {
            console.log('Song collection empty/does not exist');
        }
        await Playlist.deleteMany();
        console.log('Database cleared.');

        // Rebuild indexes
        await Song.init();

        let totalSongsSaved = 0;

        for (const [language, searchTerms] of Object.entries(languagesToFetch)) {
            console.log(`\n--- Fetching songs for Language: ${language} ---`);
            const uniqueSongsMap = new Map(); // Use map by trackId to prevent duplicates

            for (const term of searchTerms) {
                // If we already hit 500 for this language, break early
                if (uniqueSongsMap.size >= 500) break;

                const results = await fetchFromITunes(term);

                for (const track of results) {
                    if (uniqueSongsMap.size >= 500) break;

                    // Ensure required fields exist
                    if (track.trackName && track.artistName && track.artworkUrl100) {
                        if (!uniqueSongsMap.has(track.trackId)) {
                            // Select a random full-length dummy track
                            const randomTrack = FULL_LENGTH_TRACKS[Math.floor(Math.random() * FULL_LENGTH_TRACKS.length)];

                            uniqueSongsMap.set(track.trackId, {
                                title: track.trackName,
                                artist: track.artistName,
                                album: track.collectionName || 'Unknown Album',
                                // Force high-res image if possible
                                imageUrl: track.artworkUrl100.replace('100x100bb', '500x500bb'),
                                audioUrl: randomTrack.url, // Override iTunes preview with FULL track
                                duration: randomTrack.duration, // Use actual duration of the full track
                                isTrending: Math.random() > 0.8, // 20% chance to be trending
                                language: language
                            });
                        }
                    }
                }
            }

            const songsToInsert = Array.from(uniqueSongsMap.values());
            console.log(`Inserting ${songsToInsert.length} songs for ${language}...`);
            const insertedSongs = await Song.insertMany(songsToInsert);
            totalSongsSaved += insertedSongs.length;

            // Generate a default playlist for this language (Top 50 style)
            const playlistSongs = insertedSongs.slice(0, 50).map(s => s._id);
            await Playlist.create({
                title: `${language} Top 50`,
                description: `Top hit tracks randomly curated from ${language}.`,
                imageUrl: DUMMY_PLAYLIST_IMAGES[Math.floor(Math.random() * DUMMY_PLAYLIST_IMAGES.length)],
                songs: playlistSongs
            });

            // Let's create a few more generic playlists for this language just to have data
            for (let i = 1; i <= 10; i++) {
                // Pick 10 random songs per playlist
                const randomSongs = [];
                for (let j = 0; j < 10; j++) {
                    randomSongs.push(insertedSongs[Math.floor(Math.random() * insertedSongs.length)]._id);
                }
                await Playlist.create({
                    title: `${language} Mix Vol ${i}`,
                    description: `Curated mix for ${language} lovers.`,
                    imageUrl: DUMMY_PLAYLIST_IMAGES[Math.floor(Math.random() * DUMMY_PLAYLIST_IMAGES.length)], // Use a random image 
                    songs: [...new Set(randomSongs)]
                });
            }
        }

        console.log(`\n🎉 Seed completed successfully! Total songs inserted: ${totalSongsSaved}`);
        process.exit();
    } catch (error) {
        console.error(`Seed failed: ${error.message}`);
        process.exit(1);
    }
};

seedDatabase();

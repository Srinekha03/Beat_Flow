import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Song from './models/Song.js';
import Playlist from './models/Playlist.js';

dotenv.config();

const songsData = [
    {
        title: 'Night Owl',
        artist: 'Broke For Free',
        album: 'Directionless EP',
        audioUrl: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/WFMU/Broke_For_Free/Directionless_EP/Broke_For_Free_-_01_-_Night_Owl.mp3',
        imageUrl: 'https://images.unsplash.com/photo-1619983081563-430f63602796?q=80&w=500',
        duration: 337,
        isTrending: true
    },
    {
        title: 'Enthusiast',
        artist: 'Tours',
        album: 'Enthusiast',
        audioUrl: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Tours/Enthusiast/Tours_-_01_-_Enthusiast.mp3',
        imageUrl: 'https://images.unsplash.com/photo-1542204165-65bf26472b9b?q=80&w=500',
        duration: 254,
        isTrending: true
    },
    {
        title: 'Interception',
        artist: 'Kai Engel',
        album: 'Satin',
        audioUrl: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/ccCommunity/Kai_Engel/Satin/Kai_Engel_-_07_-_Interception.mp3',
        imageUrl: 'https://images.unsplash.com/photo-1493225457124-a1a2a5956093?q=80&w=500',
        duration: 260,
        isTrending: true
    },
    {
        title: 'We Are Heading to the East',
        artist: 'springtide',
        album: 'Sounds strange, weird...',
        audioUrl: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/Music_for_Video/springtide/Sounds_strange_weird_but_unmistakably_romantic_Vol1/springtide_-_03_-_We_Are_Heading_to_the_East.mp3',
        imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=500',
        duration: 172,
        isTrending: true
    },
    {
        title: 'Algorithms',
        artist: 'Chad Crouch',
        album: 'Arps',
        audioUrl: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/ccCommunity/Chad_Crouch/Arps/Chad_Crouch_-_Algorithms.mp3',
        imageUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=500',
        duration: 161,
        isTrending: false
    },
    {
        title: 'Clear The Mind',
        artist: 'Ketsa',
        album: 'A Good Resurgence',
        audioUrl: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Ketsa/A_Good_Resurgence/Ketsa_-_06_-_Clear_The_Mind.mp3',
        imageUrl: 'https://images.unsplash.com/photo-1458560871784-56d23406c091?q=80&w=500',
        duration: 219,
        isTrending: false
    },
    {
        title: 'Silent Night',
        artist: 'Dee Yan-Key',
        album: 'Christmas Greetings',
        audioUrl: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/no_curator/Dee_Yan-Key/Christmas_Greetings/Dee_Yan-Key_-_03_-_Silent_Night_Holy_Night.mp3',
        imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=500',
        duration: 242,
        isTrending: true
    }
];

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected correctly to seed...');

        await Song.deleteMany();
        await Playlist.deleteMany();

        const createdSongs = await Song.insertMany(songsData);

        const playlistsData = [
            {
                title: 'Tollywood Top 50',
                description: 'Your daily update of the most played Telugu tracks right now.',
                imageUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=500',
                songs: createdSongs.map(s => s._id)
            },
            {
                title: 'DSP Masterpieces',
                description: 'The best rock and melody hits by Devi Sri Prasad.',
                imageUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=500',
                songs: [createdSongs[0]._id]
            },
            {
                title: 'Thaman Musical',
                description: 'High energy BGM and mass tracks by S. Thaman.',
                imageUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=500',
                songs: [createdSongs[3]._id, createdSongs[6]._id]
            },
            {
                title: 'South Indian Love',
                description: 'Romantic Telugu melodies for you.',
                imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=500',
                songs: [createdSongs[2]._id, createdSongs[3]._id, createdSongs[4]._id]
            }
        ];

        // Add 500 more dummy playlists to test pagination!
        for (let i = 1; i <= 500; i++) {
            // Pick a random song to assign to this playlist
            const randomSongIndices = [];
            const numSongs = Math.floor(Math.random() * 4) + 1; // 1 to 4 songs
            for (let j = 0; j < numSongs; j++) {
                randomSongIndices.push(createdSongs[Math.floor(Math.random() * createdSongs.length)]._id);
            }

            // Generate a random image from a set of nice placeholders
            const dummyImages = [
                'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=500',
                'https://images.unsplash.com/photo-1458560871784-56d23406c091?q=80&w=500',
                'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=500',
                'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=500',
                'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=500',
                'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=500'
            ];

            playlistsData.push({
                title: `Telugu Hit Mix Vol ${i}`,
                description: `A great collection of Telugu hits generated automatically. Volume ${i}.`,
                imageUrl: dummyImages[i % dummyImages.length],
                songs: [...new Set(randomSongIndices)] // unique
            });
        }

        await Playlist.insertMany(playlistsData);

        console.log('Tollywood Data & 500+ Playlists Imported!');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

seedDatabase();

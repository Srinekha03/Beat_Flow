import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Song from './models/Song.js';
import Playlist from './models/Playlist.js';

dotenv.config();

const songsData = [
    {
        title: 'Oo Antava',
        artist: 'Indravathi Chauhan, DSP',
        album: 'Pushpa: The Rise',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // Placeholder, use the URL when replacing
        imageUrl: 'https://images.unsplash.com/photo-1619983081563-430f63602796?q=80&w=500', // Film Reel/Music image
        duration: 223,
        isTrending: true
    },
    {
        title: 'Naatu Naatu',
        artist: 'Rahul Sipligunj, Kaala Bhairava',
        album: 'RRR',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
        imageUrl: 'https://images.unsplash.com/photo-1542204165-65bf26472b9b?q=80&w=500',
        duration: 215,
        isTrending: true
    },
    {
        title: 'Samajavaragamana',
        artist: 'Sid Sriram',
        album: 'Ala Vaikunthapurramuloo',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
        imageUrl: 'https://images.unsplash.com/photo-1493225457124-a1a2a5956093?q=80&w=500',
        duration: 221,
        isTrending: true
    },
    {
        title: 'Butta Bomma',
        artist: 'Armaan Malik',
        album: 'Ala Vaikunthapurramuloo',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
        imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=500',
        duration: 198,
        isTrending: true
    },
    {
        title: 'Hoyna Hoyna',
        artist: 'Anirudh Ravichander',
        album: 'Gang Leader',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
        imageUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=500',
        duration: 254,
        isTrending: false
    },
    {
        title: 'Penny',
        artist: 'Nakash Aziz',
        album: 'Sarkaru Vaari Paata',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
        imageUrl: 'https://images.unsplash.com/photo-1458560871784-56d23406c091?q=80&w=500',
        duration: 205,
        isTrending: false
    },
    {
        title: 'Kurchi Madathapetti',
        artist: 'Sri Krishna, Sahithi',
        album: 'Guntur Kaaram',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
        imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=500',
        duration: 213,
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
                songs: [createdSongs[3]._id, createdSongs[6]._id] // Butta Bomma, Kurchi Madathapetti
            },
            {
                title: 'South Indian Love',
                description: 'Romantic Telugu melodies for you.',
                imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=500',
                songs: [createdSongs[2]._id, createdSongs[3]._id, createdSongs[4]._id]
            }
        ];

        await Playlist.insertMany(playlistsData);

        console.log('Tollywood Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

seedDatabase();

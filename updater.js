import fs from 'fs';

const songs = [
    { search: 'Oo Antava Pushpa', originalUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
    { search: 'Naatu Naatu RRR', originalUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
    { search: 'Samajavaragamana Ala Vaikunthapurramuloo', originalUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
    { search: 'Butta Bomma Ala Vaikunthapurramuloo', originalUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
    { search: 'Hoyna Hoyna Gang Leader', originalUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3' },
    { search: 'Penny Sarkaru Vaari Paata', originalUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3' },
    { search: 'Kurchi Madathapetti Guntur Kaaram', originalUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3' }
];

async function updateSeedFile() {
    let fileContent = fs.readFileSync('seedTelugu.js', 'utf8');

    for (const song of songs) {
        try {
            console.log(`Searching for: ${song.search}`);
            const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(song.search)}&entity=song&limit=1`);
            const data = await res.json();

            if (data.results && data.results.length > 0 && data.results[0].previewUrl) {
                const previewUrl = data.results[0].previewUrl;
                console.log(`Found preview: ${previewUrl}`);
                fileContent = fileContent.replace(song.originalUrl, previewUrl);
            } else {
                console.log(`No preview found for ${song.search}`);
            }
        } catch (e) {
            console.error(`Error searching for ${song.search}`, e);
        }
        // minimal delay to avoid rate limiting
        await new Promise(r => setTimeout(r, 500));
    }

    fs.writeFileSync('seedTelugu.js', fileContent, 'utf8');
    console.log('seedTelugu.js updated with real preview URLs!');
}

updateSeedFile();

const express = require('express');
const path = require('path');
const { searchYouTube, getStreamUrls } = require('yt-music-engine');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============ SEARCH FULL SONG ============
app.get('/api/search', async (req, res) => {
    const q = req.query.q;
    if (!q) return res.status(400).json({ success: false, error: "Query kosong" });

    try {
        const results = await searchYouTube(q, { limit: 15 });

        const tracks = results.map(r => ({
            id: r.videoId,
            title: r.title || "Unknown",
            artist: r.channelName || "Unknown",
            album: "YouTube Music",
            cover: r.thumbnail || `https://i.ytimg.com/vi/${r.videoId}/hqdefault.jpg`,
            preview: `/api/stream/${r.videoId}`,
            duration: parseInt(r.duration) || 0
        })).filter(t => t.id);

        res.json({ success: true, total: tracks.length, tracks });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ============ STREAM FULL AUDIO ============
app.get('/api/stream/:videoId', async (req, res) => {
    const videoId = req.params.videoId;

    try {
        const streams = await getStreamUrls(videoId);
        if (!streams || !streams.audioUrl) {
            return res.status(404).send("Audio stream nggak ditemukan");
        }

        // Proxy audio biar nggak kena CORS/Referer
        const audioRes = await fetch(streams.audioUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
                'Referer': 'https://www.youtube.com/'
            }
        });

        if (!audioRes.ok) {
            return res.status(audioRes.status).send("Gagal ambil audio");
        }

        res.setHeader('Content-Type', audioRes.headers.get('content-type') || 'audio/mp4');
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Cache-Control', 'no-cache');

        const buffer = Buffer.from(await audioRes.arrayBuffer());
        res.send(buffer);
    } catch (err) {
        res.status(500).send("Error stream: " + err.message);
    }
});

// ============ HEALTH ============
app.get('/api/health', (req, res) => {
    res.json({ status: "ok", service: "YT Music Server", timestamp: Date.now() });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`🎵 YT Music Server jalan di port ${PORT}`));

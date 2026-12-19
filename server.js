const express = require('express');
const path = require('path');
const ytdl = require('ytdl-core');
const ytsr = require('ytsr');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============ SEARCH YOUTUBE ============
app.get('/api/search', async (req, res) => {
    const q = req.query.q;
    if (!q) return res.status(400).json({ success: false, error: "Query kosong" });

    try {
        const searchResults = await ytsr(q, { limit: 15 });
        const videos = (searchResults.items || []).filter(i => i.type === 'video');

        const tracks = videos.map(v => ({
            id: v.id,
            title: v.title,
            artist: v.author?.name || "Unknown",
            album: "YouTube Music",
            cover: v.bestThumbnail?.url || v.thumbnails?.[0]?.url || `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
            preview: `/api/stream/${v.id}`,
            duration: v.duration || "0:00"
        }));

        res.json({ success: true, total: tracks.length, tracks });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ============ STREAM FULL AUDIO ============
app.get('/api/stream/:videoId', async (req, res) => {
    const videoId = req.params.videoId;
    const url = `https://www.youtube.com/watch?v=${videoId}`;

    try {
        if (!ytdl.validateURL(url)) {
            return res.status(400).send("URL YouTube nggak valid");
        }

        res.setHeader('Content-Type', 'audio/mp4');
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Cache-Control', 'no-cache');

        const stream = ytdl(url, {
            filter: 'audioonly',
            quality: 'highestaudio',
            highWaterMark: 1 << 25
        });

        stream.on('error', (err) => {
            console.error("Stream error:", err.message);
            if (!res.headersSent) res.status(500).send("Error stream: " + err.message);
            else res.end();
        });

        stream.pipe(res);
    } catch (err) {
        res.status(500).send("Error: " + err.message);
    }
});

// ============ HEALTH ============
app.get('/api/health', (req, res) => {
    res.json({ status: "ok", service: "YT Music Server (ytdl-core)", timestamp: Date.now() });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`🎵 YT Music Server jalan di port ${PORT}`));

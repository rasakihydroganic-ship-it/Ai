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

        const tracks = results.map((r, i) => ({
            id: r.videoId || r.id || String(i),
            title: r.title || "Unknown",
            artist: r.channel || r.artist || "Unknown",
            album: r.album || "YouTube Music",
            cover: r.thumbnail || `https://i.ytimg.com/vi/${r.videoId}/hqdefault.jpg`,
            preview: `/api/stream/${r.videoId || r.id}`,
            duration: r.duration || 0
        })).filter(t => t.id);

        res.json({ success: true, total: tracks.length, tracks });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ============ STREAM FULL AUDIO ============
app.get('/api/stream/:videoId', async (req, res) => {
    try {
        const streams = await getStreamUrls(req.params.videoId);
        if (!streams || !streams.audioUrl) {
            return res.status(404).send("Audio stream nggak ditemukan");
        }
        res.redirect(streams.audioUrl);
    } catch (err) {
        res.status(500).send("Error stream: " + err.message);
    }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`🎵 YT Music Server jalan di port ${PORT}`));

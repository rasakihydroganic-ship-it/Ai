const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============ SEARCH LAGU ============
app.get('/api/search', async (req, res) => {
    const q = req.query.q;
    if (!q) return res.status(400).json({ success: false, error: "Query kosong" });

    try {
        const response = await fetch(`https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=30`);
        const data = await response.json();

        const tracks = (data.data || []).map(t => ({
            id: t.id,
            title: t.title,
            artist: t.artist?.name || "Unknown",
            album: t.album?.title || "Unknown",
            cover: t.album?.cover_big || t.album?.cover_medium || "",
            preview: t.preview || "",
            duration: t.duration || 30
        })).filter(t => t.preview);

        res.json({ success: true, total: tracks.length, tracks });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ============ TRACK DETAIL ============
app.get('/api/track/:id', async (req, res) => {
    try {
        const response = await fetch(`https://api.deezer.com/track/${req.params.id}`);
        const data = await response.json();
        if (data.error) return res.status(404).json({ success: false, error: data.error.message });

        res.json({
            success: true,
            track: {
                id: data.id,
                title: data.title,
                artist: data.artist?.name,
                album: data.album?.title,
                cover: data.album?.cover_big,
                preview: data.preview,
                duration: data.duration
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ============ CHARTS ============
app.get('/api/charts', async (req, res) => {
    try {
        const response = await fetch('https://api.deezer.com/chart/0/tracks?limit=20');
        const data = await response.json();
        const tracks = (data.data || []).map(t => ({
            id: t.id,
            title: t.title,
            artist: t.artist?.name,
            album: t.album?.title,
            cover: t.album?.cover_big || t.album?.cover_medium,
            preview: t.preview,
            duration: t.duration
        })).filter(t => t.preview);
        res.json({ success: true, tracks });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ============ PROXY AUDIO (BIAR NGGAK DIBLOKIR REFERER/CORS) ============
app.get('/api/audio', async (req, res) => {
    const url = req.query.url;
    if (!url) return res.status(400).send("URL kosong");

    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
                'Referer': 'https://www.deezer.com/',
                'Origin': 'https://www.deezer.com'
            }
        });

        if (!response.ok) return res.status(response.status).send("Gagal ambil audio");

        res.setHeader('Content-Type', response.headers.get('content-type') || 'audio/mpeg');
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Cache-Control', 'public, max-age=3600');

        const buffer = Buffer.from(await response.arrayBuffer());
        res.send(buffer);
    } catch (err) {
        res.status(500).send("Error proxy: " + err.message);
    }
});

// ============ HEALTH ============
app.get('/api/health', (req, res) => {
    res.json({ status: "ok", service: "Green Music API", timestamp: Date.now() });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`🎵 Green Music Server jalan di port ${PORT}`));

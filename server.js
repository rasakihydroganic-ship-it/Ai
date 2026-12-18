const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============ SEARCH LAGU (iTunes API) ============
app.get('/api/search', async (req, res) => {
    const q = req.query.q;
    if (!q) return res.status(400).json({ success: false, error: "Query kosong" });

    try {
        const response = await fetch(
            `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=30`
        );
        const data = await response.json();

        const tracks = (data.results || []).map(t => ({
            id: t.trackId,
            title: t.trackName,
            artist: t.artistName || "Unknown",
            album: t.collectionName || "Unknown",
            cover: (t.artworkUrl100 || "").replace("100x100", "600x600"),
            preview: t.previewUrl || "",
            duration: Math.floor((t.trackTimeMillis || 30000) / 1000)
        })).filter(t => t.preview);

        res.json({ success: true, total: tracks.length, tracks });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ============ TRACK DETAIL ============
app.get('/api/track/:id', async (req, res) => {
    try {
        const response = await fetch(`https://itunes.apple.com/lookup?id=${req.params.id}&entity=song`);
        const data = await response.json();
        const t = data.results && data.results[0];
        if (!t) return res.status(404).json({ success: false, error: "Track nggak ditemukan" });

        res.json({
            success: true,
            track: {
                id: t.trackId,
                title: t.trackName,
                artist: t.artistName,
                album: t.collectionName,
                cover: (t.artworkUrl100 || "").replace("100x100", "600x600"),
                preview: t.previewUrl,
                duration: Math.floor((t.trackTimeMillis || 30000) / 1000)
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ============ CHARTS / TRENDING (iTunes RSS) ============
app.get('/api/charts', async (req, res) => {
    try {
        const response = await fetch('https://itunes.apple.com/us/rss/topsongs/limit=20/json');
        const data = await response.json();

        const entries = data.feed?.entry || [];
        const tracks = entries.map((e, i) => ({
            id: e.id?.attributes?.imId || i,
            title: e.title?.label || "Unknown",
            artist: e["im:artist"]?.label || "Unknown",
            album: e["im:collection"]?.label || "Unknown",
            cover: (e["im:image"]?.[2]?.label || "").replace("170x170", "600x600"),
            preview: e.link?.find(l => l.attributes?.type === "audio/x-m4a" || l.attributes?.rel === "enclosure")?.attributes?.href || "",
            duration: 30
        })).filter(t => t.preview);

        res.json({ success: true, tracks });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ============ PROXY AUDIO ============
app.get('/api/audio', async (req, res) => {
    const url = req.query.url;
    if (!url) return res.status(400).send("URL kosong");

    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
                'Referer': 'https://music.apple.com/',
                'Origin': 'https://music.apple.com'
            }
        });

        if (!response.ok) return res.status(response.status).send("Gagal ambil audio");

        res.setHeader('Content-Type', response.headers.get('content-type') || 'audio/mp4');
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
    res.json({ status: "ok", service: "Green Music API (iTunes)", timestamp: Date.now() });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`🎵 Green Music Server (iTunes) jalan di port ${PORT}`));

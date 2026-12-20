const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// DAFTAR INSTANCE INVIDIOUS
// ==========================================
const INVIDIOUS_INSTANCES = [
    'https://invidious.f5.si',
    'https://invi.susurrando.com',
    'https://invidious.darkness.services',
    'https://yewtu.be',
    'https://inv.nadeko.net',
    'https://invidious.nerdvpn.de',
    'https://invidious.tiekoetter.com',
    'https://iv.melmac.space',
    'https://eu.yt.chocolatemoo53.com',
    'https://yt.chocolatemoo53.com',
    'https://inv.us.projectsegfau.lt',
    'https://invidious.einfachzocken.eu'
];

// ==========================================
// SEARCH LAGU
// ==========================================
app.get('/api/search', async (req, res) => {
    const q = req.query.q;
    if (!q) return res.status(400).json({ success: false, error: "Query kosong" });

    for (const instance of INVIDIOUS_INSTANCES) {
        try {
            const url = `${instance}/api/v1/search?q=${encodeURIComponent(q)}&type=video&sort_by=relevance`;
            const r = await fetch(url, {
                headers: { 'User-Agent': 'Mozilla/5.0' },
                signal: AbortSignal.timeout(5000)
            });
            if (!r.ok) continue;

            const data = await r.json();
            const tracks = (data || []).map(v => ({
                id: v.videoId,
                title: v.title,
                artist: v.author || "Unknown",
                album: "YouTube",
                cover: `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
                preview: `/api/stream/${v.videoId}`,
                duration: v.lengthSeconds || 0
            })).filter(t => t.id);

            if (tracks.length > 0) {
                return res.json({ success: true, total: tracks.length, tracks, instance });
            }
        } catch (e) {
            continue;
        }
    }

    res.status(500).json({ success: false, error: "Semua Invidious instance gagal buat search" });
});

// ==========================================
// STREAM AUDIO (FIX: ?local=true + fallback formatStreams)
// ==========================================
app.get('/api/stream/:videoId', async (req, res) => {
    const videoId = req.params.videoId;
    const range = req.headers.range;

    for (const instance of INVIDIOUS_INSTANCES) {
        try {
            // PAKE ?local=true BIAR INVIDIOUS YG PROXY AUDIO
            const url = `${instance}/api/v1/videos/${videoId}?local=true`;
            const r = await fetch(url, {
                headers: { 'User-Agent': 'Mozilla/5.0' },
                signal: AbortSignal.timeout(8000)
            });
            if (!r.ok) continue;

            const data = await r.json();

            // 1. Coba adaptiveFormats audio
            let audioFormats = (data.adaptiveFormats || []).filter(f =>
                f.type && f.type.startsWith('audio')
            );

            // 2. Fallback ke formatStreams (video+audio gabung) kalau adaptiveFormats kosong
            if (audioFormats.length === 0 && data.formatStreams) {
                audioFormats = data.formatStreams.filter(f => f.type && f.type.includes('mp4'));
            }

            if (audioFormats.length === 0) continue;

            const bestAudio = audioFormats.sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0];
            if (!bestAudio || !bestAudio.url) continue;

            // Fetch audio (udah lewat Invidious proxy karena ?local=true)
            const fetchHeaders = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
                'Referer': instance + '/'
            };
            if (range) fetchHeaders['Range'] = range;

            const audioRes = await fetch(bestAudio.url, { headers: fetchHeaders });
            if (!audioRes.ok && audioRes.status !== 206) continue;

            res.status(audioRes.status);
            res.setHeader('Content-Type', audioRes.headers.get('content-type') || 'audio/mp4');
            res.setHeader('Accept-Ranges', 'bytes');
            if (audioRes.headers.get('content-length')) {
                res.setHeader('Content-Length', audioRes.headers.get('content-length'));
            }
            if (audioRes.headers.get('content-range')) {
                res.setHeader('Content-Range', audioRes.headers.get('content-range'));
            }
            res.setHeader('Cache-Control', 'no-cache');

            const buffer = Buffer.from(await audioRes.arrayBuffer());
            return res.send(buffer);
        } catch (e) {
            console.log(`Instance ${instance} gagal stream:`, e.message);
            continue;
        }
    }

    res.status(404).send("Semua Invidious instance gagal buat stream audio");
});

// ==========================================
// CHARTS / TRENDING
// ==========================================
app.get('/api/charts', async (req, res) => {
    for (const instance of INVIDIOUS_INSTANCES) {
        try {
            const url = `${instance}/api/v1/trending?type=music`;
            const r = await fetch(url, {
                headers: { 'User-Agent': 'Mozilla/5.0' },
                signal: AbortSignal.timeout(5000)
            });
            if (!r.ok) continue;

            const data = await r.json();
            const tracks = (data || []).map(v => ({
                id: v.videoId,
                title: v.title,
                artist: v.author || "Unknown",
                album: "YouTube Trending",
                cover: `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
                preview: `/api/stream/${v.videoId}`,
                duration: v.lengthSeconds || 0
            })).filter(t => t.id);

            if (tracks.length > 0) {
                return res.json({ success: true, tracks });
            }
        } catch (e) {
            continue;
        }
    }

    res.status(500).json({ success: false, error: "Semua Invidious instance gagal buat charts" });
});

// ==========================================
// HEALTH CHECK
// ==========================================
app.get('/api/health', (req, res) => {
    res.json({
        status: "ok",
        service: "Invidious Music Engine",
        instances: INVIDIOUS_INSTANCES.length,
        timestamp: Date.now()
    });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`🎵 Invidious Music Engine jalan di port ${PORT}`));

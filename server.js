const express = require('express');
const axios = require('axios');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============ KONFIGURASI ============
const API_KEYS = [
    "syaa-44567ART", // API KEY LU (Bisa tambahin banyak di sini)
    // "syaa-key-lain",
];
const SYAABOT_URL = "https://api.syaabot.web.id/api/ai/claude";

let keyIndex = 0;
const cache = new Map();
const CACHE_TTL = 10 * 60 * 1000; // 10 menit

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

function getNextKey() {
    const key = API_KEYS[keyIndex];
    keyIndex = (keyIndex + 1) % API_KEYS.length;
    return key;
}

async function tembakSyaaBot(prompt, systemPrompt = "", retries = 3) {
    const key = getNextKey();
    const url = `${SYAABOT_URL}?apikey=${key}`;

    try {
        const payload = { prompt };
        if (systemPrompt) payload.system = systemPrompt; // Kalau mau custom persona

        const res = await axios.post(url, payload, {
            headers: { 'Content-Type': 'application/json' },
            timeout: 30000
        });
        return res.data;
    } catch (err) {
        if (err.response && (err.response.status === 429 || err.response.status >= 500) && retries > 0) {
            const wait = Math.pow(2, 3 - retries) * 1000;
            console.log(`[!] Kena Limit/Error! Nunggu ${wait}ms...`);
            await sleep(wait);
            return tembakSyaaBot(prompt, systemPrompt, retries - 1);
        }
        throw err;
    }
}

// ============ ENDPOINT API ============
app.post('/api/claude', async (req, res) => {
    const { prompt, system } = req.body;
    if (!prompt) return res.status(400).json({ error: "Prompt kosong" });

    const cacheKey = prompt.toLowerCase().trim();
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.ts < CACHE_TTL) {
        return res.json({ ...cached.data, cached: true });
    }

    try {
        // Delay random biar aman
        await sleep(Math.floor(Math.random() * 1500) + 500);

        const data = await tembakSyaaBot(prompt, system);

        cache.set(cacheKey, { data, ts: Date.now() });
        res.json(data);
    } catch (error) {
        res.status(500).json({ 
            error: "Gagal nembak SyaaBot", 
            details: error.response?.data || error.message 
        });
    }
});

app.listen(process.env.PORT || 8080, () => {
    console.log("🔥 Anti-Limit Claude Server jalan di port 8080!");
});

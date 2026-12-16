const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============ KONFIGURASI ============
const API_KEY = "syaa-795559"; // API KEY PUBLIK LU
const SYAABOT_URL = "https://api.syaabot.web.id/api/ai/claude";

// Cache sederhana biar hemat request
const cache = new Map();
const CACHE_TTL = 10 * 60 * 1000; // 10 menit

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function tembakSyaaBot(prompt, retries = 3) {
    const url = `${SYAABOT_URL}?apikey=${API_KEY}`;

    try {
        console.log(`[DEBUG] Nembak SyaaBot...`);

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
                'Origin': 'https://api.syaabot.web.id',
                'Referer': 'https://api.syaabot.web.id/',
                'Accept': 'application/json, text/plain, */*',
                'Accept-Language': 'en-US,en;q=0.9',
                'Sec-Fetch-Dest': 'empty',
                'Sec-Fetch-Mode': 'cors',
                'Sec-Fetch-Site': 'same-site'
            },
            body: JSON.stringify({ prompt })
        });

        const rawText = await response.text();
        console.log(`[DEBUG] Status: ${response.status}`);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${rawText.substring(0, 150)}`);
        }

        return JSON.parse(rawText);

    } catch (err) {
        console.error(`[DEBUG] Error: ${err.message}`);

        if (retries > 0) {
            const wait = Math.pow(2, 3 - retries) * 1000;
            console.log(`[DEBUG] Retry dalam ${wait}ms...`);
            await sleep(wait);
            return tembakSyaaBot(prompt, retries - 1);
        }
        throw err;
    }
}

app.post('/api/claude', async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: "Prompt kosong" });

    const cacheKey = prompt.toLowerCase().trim();
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.ts < CACHE_TTL) {
        return res.json({ ...cached.data, cached: true });
    }

    try {
        await sleep(Math.floor(Math.random() * 1000) + 500);
        const data = await tembakSyaaBot(prompt);
        cache.set(cacheKey, { data, ts: Date.now() });
        res.json(data);
    } catch (error) {
        res.status(500).json({
            error: "Gagal nembak SyaaBot",
            details: error.message
        });
    }
});

app.listen(process.env.PORT || 8080, () => {
    console.log("🔥 Server Claude Sendiri jalan di port 8080!");
});

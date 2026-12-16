const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============ URL WORKER BARU LU ============
const WORKER_URL = "https://syaabots.rasakihydroganic.workers.dev/";

app.post('/api/claude', async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) {
        return res.status(400).json({ error: "Prompt kosong" });
    }

    try {
        console.log(`[DEBUG] Nembak Worker: ${prompt.substring(0, 50)}...`);

        // Coba POST dulu
        let response = await fetch(WORKER_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt })
        });

        // Kalau 400, coba GET ?prompt=
        if (response.status === 400) {
            console.log("[DEBUG] POST 400, coba GET...");
            response = await fetch(`${WORKER_URL}?prompt=${encodeURIComponent(prompt)}`, {
                method: 'GET'
            });
        }

        const rawText = await response.text();
        console.log(`[DEBUG] Status: ${response.status}`);

        if (!response.ok) {
            return res.status(response.status).json({
                error: `Worker Error ${response.status}`,
                details: rawText.substring(0, 200)
            });
        }

        const data = JSON.parse(rawText);
        res.json(data);

    } catch (error) {
        console.error(`[DEBUG] Error: ${error.message}`);
        res.status(500).json({
            error: "Gagal nembak Worker",
            details: error.message
        });
    }
});

app.listen(process.env.PORT || 8080, () => {
    console.log("🔥 Server Claude via Worker jalan di port 8080!");
});

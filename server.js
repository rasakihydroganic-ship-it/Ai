const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const db = new Database('nada.db');
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const JWT_SECRET = process.env.JWT_SECRET || 'ganti-ini-rahasia-panjang-sekali';

// ============ DATABASE ============
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS playlists (
    id TEXT PRIMARY KEY,
    user_id INTEGER,
    name TEXT,
    tracks TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    track_id TEXT,
    title TEXT,
    artist TEXT,
    thumb TEXT,
    played_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    track_id TEXT,
    title TEXT,
    artist TEXT,
    thumb TEXT,
    UNIQUE(user_id, track_id)
  );
`);

// ============ AUTH MIDDLEWARE ============
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token' });
  const token = authHeader.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// ============ REGISTER ============
app.post('/api/auth/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username & password wajib diisi' });
  if (username.length < 3) return res.status(400).json({ error: 'Username minimal 3 karakter' });
  if (password.length < 4) return res.status(400).json({ error: 'Password minimal 4 karakter' });

  try {
    const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (exists) return res.status(409).json({ error: 'Username udah dipake' });

    const hash = bcrypt.hashSync(password, 10);
    const info = db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run(username, hash);
    const user = { id: info.lastInsertRowid, username };

    const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '30d' });
    res.json({ user, token });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============ LOGIN ============
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username & password wajib diisi' });

  try {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!user) return res.status(401).json({ error: 'Username atau password salah' });

    const ok = bcrypt.compareSync(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Username atau password salah' });

    const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '30d' });
    res.json({ user: { id: user.id, username: user.username }, token });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============ PLAYLISTS ============
app.get('/api/playlists', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM playlists WHERE user_id = ?').all(req.user.userId);
  res.json(rows.map(r => ({ id: r.id, name: r.name, tracks: JSON.parse(r.tracks || '[]') })));
});

app.post('/api/playlists', authMiddleware, (req, res) => {
  const { id, name, tracks } = req.body;
  if (!id || !name) return res.status(400).json({ error: 'id & name wajib diisi' });
  db.prepare('INSERT OR REPLACE INTO playlists (id, user_id, name, tracks, updated_at) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)')
    .run(id, req.user.userId, name, JSON.stringify(tracks || []));
  res.json({ ok: true });
});

app.delete('/api/playlists/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM playlists WHERE id = ? AND user_id = ?').run(req.params.id, req.user.userId);
  res.json({ ok: true });
});

// ============ HISTORY ============
app.get('/api/history', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM history WHERE user_id = ? ORDER BY played_at DESC LIMIT 20').all(req.user.userId);
  res.json(rows);
});

app.post('/api/history', authMiddleware, (req, res) => {
  const { trackId, title, artist, thumb } = req.body;
  db.prepare('INSERT INTO history (user_id, track_id, title, artist, thumb) VALUES (?, ?, ?, ?, ?)')
    .run(req.user.userId, trackId, title, artist, thumb);
  res.json({ ok: true });
});

// ============ FAVORITES ============
app.get('/api/favorites', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM favorites WHERE user_id = ?').all(req.user.userId);
  res.json(rows);
});

app.post('/api/favorites', authMiddleware, (req, res) => {
  const { trackId, title, artist, thumb } = req.body;
  db.prepare('INSERT OR IGNORE INTO favorites (user_id, track_id, title, artist, thumb) VALUES (?, ?, ?, ?, ?)')
    .run(req.user.userId, trackId, title, artist, thumb);
  res.json({ ok: true });
});

app.delete('/api/favorites/:trackId', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM favorites WHERE user_id = ? AND track_id = ?').run(req.user.userId, req.params.trackId);
  res.json({ ok: true });
});

// ============ LIRIK (LRCLIB) ============
app.get('/api/lyrics', async (req, res) => {
  const { artist, title } = req.query;
  if (!artist || !title) return res.status(400).json({ error: 'artist & title required' });
  try {
    const url = `https://lrclib.net/api/get?artist_name=${encodeURIComponent(artist)}&track_name=${encodeURIComponent(title)}`;
    const r = await fetch(url, { headers: { 'User-Agent': 'NadaMusic/1.0' } });
    if (r.status === 404) return res.json({ synced: null, plain: null });
    const data = await r.json();
    res.json({ synced: data.syncedLyrics || null, plain: data.plainLyrics || null });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Nada Server', timestamp: Date.now() });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`🎵 Nada Server jalan di port ${PORT}`));

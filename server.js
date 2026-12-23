// ==========================================
// NADA SERVER
// Backend buat login/register + sinkron playlist & history.
// Juga ngelayanin file statis (index.html, manifest.json, sw.js, icon) -
// jadi satu service Render ini aja yang kepake, gak perlu Netlify lagi.
// ==========================================
const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'nada-dev-secret-ganti-di-render-env';
const DB_FILE = path.join(__dirname, 'db.json');

app.use(express.json());

// Kalau body yang dikirim client bukan JSON valid (atau kosong), jangan biarin
// nyangkut/crash diem-diem - langsung balikin pesan JSON yang jelas.
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body gak valid' });
  }
  next(err);
});

// Bungkus semua route async/sync biar error apa pun selalu kebales JSON,
// gak pernah connection putus tanpa body (penyebab "Unexpected end of JSON input").
function safe(handler) {
  return (req, res, next) => {
    try {
      const result = handler(req, res, next);
      if (result && typeof result.catch === 'function') {
        result.catch((e) => {
          console.error(e);
          if (!res.headersSent) res.status(500).json({ error: 'Server error: ' + e.message });
        });
      }
    } catch (e) {
      console.error(e);
      if (!res.headersSent) res.status(500).json({ error: 'Server error: ' + e.message });
    }
  };
}

// ==========================================
// DB SEDERHANA (FILE JSON)
// Catatan: di hosting gratis kayak Render free tier, disk bisa kereset
// kalau service di-redeploy. Buat hobby project kecil ini cukup aman,
// tapi bukan database produksi beneran.
// ==========================================
function loadDb() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    return { users: [], playlists: {}, history: {} };
  }
}
function saveDb(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}
if (!fs.existsSync(DB_FILE)) saveDb({ users: [], playlists: {}, history: {} });

function findUserByUsername(db, username) {
  return db.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
}

// ==========================================
// AUTH MIDDLEWARE
// ==========================================
function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Belum login' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.uid;
    next();
  } catch {
    return res.status(401).json({ error: 'Sesi login udah gak valid, login ulang ya' });
  }
}

// ==========================================
// AUTH ROUTES
// ==========================================
app.post('/api/auth/register', safe((req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'Username & password wajib diisi' });
  if (username.length < 3) return res.status(400).json({ error: 'Username minimal 3 karakter' });
  if (password.length < 6) return res.status(400).json({ error: 'Password minimal 6 karakter' });

  const db = loadDb();
  if (findUserByUsername(db, username)) {
    return res.status(409).json({ error: 'Username udah dipake, coba yang lain' });
  }

  const user = {
    id: 'u_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
    username,
    passwordHash: bcrypt.hashSync(password, 10)
  };
  db.users.push(user);
  db.playlists[user.id] = [];
  db.history[user.id] = [];
  saveDb(db);

  const token = jwt.sign({ uid: user.id, username: user.username }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ token, user: { id: user.id, username: user.username } });
}));

app.post('/api/auth/login', safe((req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'Username & password wajib diisi' });

  const db = loadDb();
  const user = findUserByUsername(db, username);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Username atau password salah' });
  }

  const token = jwt.sign({ uid: user.id, username: user.username }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ token, user: { id: user.id, username: user.username } });
}));

// ==========================================
// PLAYLISTS (perlu login)
// ==========================================
app.get('/api/playlists', authRequired, safe((req, res) => {
  const db = loadDb();
  res.json(db.playlists[req.userId] || []);
}));

app.post('/api/playlists', authRequired, safe((req, res) => {
  const incoming = req.body || {};
  if (!incoming.id || !incoming.name) return res.status(400).json({ error: 'Data playlist gak lengkap' });

  const db = loadDb();
  if (!db.playlists[req.userId]) db.playlists[req.userId] = [];
  const list = db.playlists[req.userId];
  const idx = list.findIndex((p) => p.id === incoming.id);
  const playlist = { id: incoming.id, name: incoming.name, tracks: incoming.tracks || [] };
  if (idx >= 0) list[idx] = playlist; else list.push(playlist);
  saveDb(db);
  res.json({ ok: true });
}));

// ==========================================
// HISTORY (perlu login)
// ==========================================
app.get('/api/history', authRequired, safe((req, res) => {
  const db = loadDb();
  res.json(db.history[req.userId] || []);
}));

app.post('/api/history', authRequired, safe((req, res) => {
  const { trackId, title, artist, thumb } = req.body || {};
  if (!trackId) return res.status(400).json({ error: 'trackId wajib diisi' });

  const db = loadDb();
  if (!db.history[req.userId]) db.history[req.userId] = [];
  let hist = db.history[req.userId].filter((h) => h.track_id !== trackId);
  hist.unshift({ track_id: trackId, title, artist, thumb, ts: Date.now() });
  db.history[req.userId] = hist.slice(0, 30);
  saveDb(db);
  res.json({ ok: true });
}));

// ==========================================
// FILE STATIS (index.html, manifest.json, sw.js, icon)
// Header no-store biar CDN/edge cache (misal punya Railway) gak nahan versi
// lama dari file-file ini - setiap deploy baru langsung keliatan efeknya.
// ==========================================
app.use(express.static(__dirname, {
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  }
}));

// Jaring pengaman terakhir: error apa pun yang kelewat tetep kebales JSON,
// bukan dibiarin connection putus tanpa body.
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'Server error: ' + (err && err.message ? err.message : 'unknown') });
});

app.listen(PORT, () => {
  console.log('Nada server jalan di port ' + PORT);
});

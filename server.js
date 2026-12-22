<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>Nada</title>
<meta name="theme-color" content="#121216">
<link rel="manifest" href="./manifest.json">
<link rel="icon" href="./icon-192.png">
<link rel="apple-touch-icon" href="./icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  html, body { height: 100%; }
  body {
    font-family: 'Inter', sans-serif; background: #0b0b0f; color: #f2f2f5;
    overflow: hidden; font-size: 14px;
    padding-top: env(safe-area-inset-top); padding-bottom: env(safe-area-inset-bottom);
  }
  button { font-family: inherit; cursor: pointer; border: none; background: none; color: inherit; }
  input { font-family: inherit; }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-thumb { background: #2b2b33; border-radius: 3px; }

  .app { height: 100vh; display: flex; flex-direction: column; }

  .topbar { flex-shrink: 0; padding: 14px 16px 10px; display: flex; align-items: center; gap: 10px; }
  .brand { display: flex; align-items: center; gap: 8px; font-weight: 800; font-size: 16px; margin-right: 4px; }
  .brand .bars { display: flex; align-items: flex-end; gap: 2px; height: 16px; }
  .brand .bars span { width: 3px; border-radius: 2px; display: inline-block; }
  .search-wrap { flex: 1; display: flex; align-items: center; gap: 8px; background: #1c1c22; border: 1px solid #2a2a33; border-radius: 22px; padding: 9px 14px; }
  .search-wrap input { flex: 1; background: transparent; border: none; color: #fff; font-size: 13.5px; outline: none; }
  .search-wrap input::placeholder { color: #71717a; }
  .icon-btn { width: 34px; height: 34px; border-radius: 50%; background: #1c1c22; border: 1px solid #2a2a33; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

  .user-area { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
  .user-chip { display: flex; align-items: center; background: #1c1c22; border: 1px solid #2a2a33; border-radius: 20px; padding: 6px 12px; font-size: 12px; font-weight: 600; max-width: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .auth-btn { padding: 8px 12px; border-radius: 20px; background: #f2f2f5; color: #0b0b0f; font-size: 12px; font-weight: 700; }

  .tabs { flex-shrink: 0; display: flex; gap: 6px; padding: 2px 16px 10px; overflow-x: auto; }
  .tab-pill { padding: 7px 15px; border-radius: 18px; background: #1c1c22; color: #b6b6c0; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
  .tab-pill.active { background: #f2f2f5; color: #0b0b0f; }

  .content { flex: 1; overflow-y: auto; padding: 4px 16px 18px; }
  .content::-webkit-scrollbar { width: 0; }
  .view { display: none; }
  .view.show { display: block; }

  .section-title { font-size: 15px; font-weight: 700; margin: 14px 0 10px; display: flex; align-items: center; justify-content: space-between; }
  .section-title .more { font-size: 11px; font-weight: 600; color: #8b8b96; }

  .empty-state { text-align: center; padding: 60px 20px; color: #6f6f78; }
  .empty-state svg { opacity: 0.5; margin-bottom: 14px; }
  .empty-state p { font-size: 13px; line-height: 1.6; }

  .track-row { display: flex; align-items: center; gap: 12px; padding: 8px 6px; border-radius: 10px; }
  .track-row:active { background: #18181e; }
  .track-row .thumb { width: 46px; height: 46px; border-radius: 8px; object-fit: cover; background: #1c1c22; flex-shrink: 0; }
  .track-row .meta { flex: 1; min-width: 0; }
  .track-row .meta .t { font-size: 13.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .track-row .meta .a { font-size: 11.5px; color: #8b8b96; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px; }
  .track-row.playing .meta .t { color: #a78bfa; }
  .row-btn { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #b6b6c0; flex-shrink: 0; }
  .row-btn:active { background: #26262e; }

  .playlist-card { display: flex; align-items: center; justify-content: space-between; padding: 12px; background: #16161b; border: 1px solid #222228; border-radius: 12px; margin-bottom: 10px; }
  .playlist-card .pl-name { font-weight: 700; font-size: 13.5px; }
  .playlist-card .pl-count { font-size: 11px; color: #8b8b96; margin-top: 3px; }
  .new-playlist-btn { width: 100%; padding: 12px; border: 1px dashed #30303a; border-radius: 12px; color: #9a9aa5; font-size: 12.5px; margin-bottom: 12px; }

  .now-playing { flex-shrink: 0; margin: 0 10px 10px; border-radius: 16px; background: linear-gradient(135deg, #1a1a22, #15151b); border: 1px solid #262630; padding: 10px 12px; display: none; flex-direction: column; gap: 8px; }
  .now-playing.show { display: flex; }
  .np-main { display: flex; align-items: center; gap: 10px; }
  .np-main img { width: 44px; height: 44px; border-radius: 8px; object-fit: cover; flex-shrink: 0; }
  .np-meta { flex: 1; min-width: 0; }
  .np-meta .t { font-size: 13px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .np-meta .a { font-size: 11px; color: #9a9aa5; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .np-controls { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
  .np-controls button { width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #f2f2f5; }
  .np-controls button.play-pause { width: 40px; height: 40px; background: #f2f2f5; color: #0b0b0f; }
  .np-seek { display: flex; align-items: center; gap: 8px; }
  .np-seek span { font-size: 10px; color: #8b8b96; font-variant-numeric: tabular-nums; width: 32px; flex-shrink: 0; }
  .np-seek span:last-child { text-align: right; }
  .np-seek input[type=range] { flex: 1; -webkit-appearance: none; height: 3px; border-radius: 2px; background: #2e2e38; outline: none; }
  .np-seek input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 11px; height: 11px; border-radius: 50%; background: #f2f2f5; }

  .lyrics-toggle { background: #1c1c22; border: 1px solid #2a2a33; border-radius: 14px; padding: 4px 10px; font-size: 10.5px; font-weight: 600; color: #b6b6c0; }

  #ytplayer-host { position: absolute; width: 2px; height: 2px; overflow: hidden; opacity: 0; pointer-events: none; top: 0; left: 0; }

  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 20px; }
  .modal-overlay.hide { display: none; }
  .modal { width: 100%; max-width: 360px; background: #17171d; border: 1px solid #262630; border-radius: 16px; padding: 20px; max-height: 85vh; overflow-y: auto; }
  .modal h2 { font-size: 17px; margin-bottom: 8px; }
  .modal p { font-size: 12.5px; color: #a3a3ad; line-height: 1.6; margin-bottom: 10px; }
  .modal ol { font-size: 12.5px; color: #c6c6cf; line-height: 1.8; margin: 8px 0 14px 18px; }
  .modal ol a { color: #a78bfa; }
  .modal input { width: 100%; background: #0f0f13; border: 1px solid #2a2a33; border-radius: 9px; padding: 11px 12px; color: #fff; font-size: 13px; outline: none; margin-bottom: 12px; }
  .modal input:focus { border-color: #a78bfa; }
  .modal-btn { width: 100%; padding: 12px; border-radius: 10px; background: #a78bfa; color: #0b0b0f; font-weight: 700; font-size: 13.5px; }
  .modal-note { font-size: 10.5px; color: #6f6f78; margin-top: 10px; line-height: 1.5; }

  .auth-modal { position: fixed; inset: 0; background: rgba(0,0,0,0.65); z-index: 300; display: flex; align-items: center; justify-content: center; padding: 20px; }
  .auth-modal.hide { display: none; }
  .auth-card { width: 100%; max-width: 340px; background: #17171d; border: 1px solid #262630; border-radius: 16px; padding: 20px; }
  .auth-card h2 { font-size: 17px; margin-bottom: 6px; }
  .auth-card p { font-size: 12px; color: #a3a3ad; margin-bottom: 14px; }
  .auth-card input { width: 100%; background: #0f0f13; border: 1px solid #2a2a33; border-radius: 9px; padding: 11px 12px; color: #fff; font-size: 13px; outline: none; margin-bottom: 10px; }
  .auth-card .btn { width: 100%; padding: 12px; border-radius: 10px; background: #a78bfa; color: #0b0b0f; font-weight: 700; font-size: 13.5px; margin-bottom: 8px; }
  .auth-switch { text-align: center; font-size: 12px; color: #8b8b96; }
  .auth-switch button { color: #a78bfa; font-weight: 600; text-decoration: underline; }

  .lyrics-overlay { position: fixed; inset: 0; background: #0b0b0f; z-index: 250; display: flex; flex-direction: column; padding: 16px; padding-top: calc(env(safe-area-inset-top) + 16px); }
  .lyrics-overlay.hide { display: none; }
  .lyrics-top { display: flex; align-items: center; gap: 12px; padding-bottom: 14px; border-bottom: 1px solid #262630; }
  .lyrics-top img { width: 48px; height: 48px; border-radius: 10px; object-fit: cover; }
  .lyrics-meta { flex: 1; min-width: 0; }
  .lyrics-title { font-size: 14px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .lyrics-artist { font-size: 12px; color: #9a9aa5; margin-top: 2px; }
  .lyrics-close { width: 34px; height: 34px; border-radius: 50%; background: #1c1c22; border: 1px solid #2a2a33; color: #e7e7ec; font-size: 15px; }
  .lyrics-body { flex: 1; overflow-y: auto; padding: 18px 4px; font-size: 16px; line-height: 1.9; color: #9a9aa5; text-align: center; }
  .lyric-line { padding: 6px 8px; transition: color 0.25s; }
  .lyric-line.active-line { color: #f2f2f5; font-weight: 700; }

  .toast { position: fixed; bottom: 100px; left: 50%; transform: translateX(-50%) translateY(16px); background: #1c1c22; border: 1px solid #2e2e38; color: #f2f2f5; padding: 10px 16px; border-radius: 10px; font-size: 12px; opacity: 0; pointer-events: none; transition: opacity 0.2s, transform 0.2s; z-index: 350; max-width: 85vw; text-align: center; }
  .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

  .spinner { width: 20px; height: 20px; border: 2px solid #35353f; border-top-color: #a78bfa; border-radius: 50%; animation: spin 0.8s linear infinite; margin: 30px auto; }
  @keyframes spin { to { transform: rotate(360deg); } }
</style>
</head>
<body>
<div class="app">

  <div class="topbar">
    <div class="brand">
      <div class="bars">
        <span style="height:6px;background:#2dd4bf;"></span>
        <span style="height:14px;background:#6366f1;"></span>
        <span style="height:10px;background:#a855f7;"></span>
      </div>
      Nada
    </div>
    <div class="search-wrap">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8b8b96" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
      <input id="searchInput" type="text" placeholder="Cari judul lagu atau artis..." enterkeyhint="search">
    </div>
    <div class="user-area" id="userArea"></div>
    <button class="icon-btn" id="settingsBtn" aria-label="Pengaturan">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#cfcfd6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.14.36.4.68.73.9.3.2.66.31 1.03.31H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
    </button>
  </div>

  <div class="tabs">
    <button class="tab-pill active" data-view="home">Beranda</button>
    <button class="tab-pill" data-view="search">Hasil Cari</button>
    <button class="tab-pill" data-view="library">Playlist</button>
  </div>

  <div class="content">
    <div class="view show" id="view-home">
      <div class="section-title">Baru diputar</div>
      <div id="recentList"></div>
      <div class="section-title" style="margin-top:22px;">Playlist kamu</div>
      <div id="homePlaylists"></div>
    </div>

    <div class="view" id="view-search">
      <div id="searchStatus"></div>
      <div id="searchResults"></div>
    </div>

    <div class="view" id="view-library">
      <button class="new-playlist-btn" id="newPlaylistBtn">+ Buat Playlist Baru</button>
      <div id="libraryList"></div>
    </div>
  </div>

  <div class="now-playing" id="nowPlaying">
    <div class="np-main">
      <img id="npThumb" src="" alt="">
      <div class="np-meta">
        <div class="t" id="npTitle">—</div>
        <div class="a" id="npArtist">—</div>
      </div>
      <div class="np-controls">
        <button id="prevBtn" aria-label="Sebelumnya"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zM20 6L8 12l12 6z"/></svg></button>
        <button class="play-pause" id="playPauseBtn" aria-label="Play/Pause"><svg id="playIcon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l12 7-12 7z"/></svg></button>
        <button id="nextBtn" aria-label="Berikutnya"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M16 6h2v12h-2zM4 6l12 6-12 6z"/></svg></button>
        <button class="lyrics-toggle" id="lyricsToggle">Lirik</button>
      </div>
    </div>
    <div class="np-seek">
      <span id="curTime">0:00</span>
      <input type="range" id="seekBar" min="0" max="100" value="0">
      <span id="durTime">0:00</span>
    </div>
  </div>

</div>

<div id="ytplayer-host"></div>

<div class="modal-overlay hide" id="setupModal">
  <div class="modal">
    <h2>Setup Nada</h2>
    <p>Buat fitur cari lagu, Nada butuh API key YouTube Data API v3 punya kamu sendiri (gratis, cuma akun Google biasa).</p>
    <ol>
      <li>Buka <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener">Google Cloud Console → Credentials</a></li>
      <li>Bikin project baru (nama bebas)</li>
      <li>Di menu "Enabled APIs" aktifkan <b>YouTube Data API v3</b></li>
      <li>Di halaman Credentials, klik <b>Create Credentials → API Key</b></li>
      <li>Copy API key-nya, paste di bawah ini</li>
    </ol>
    <input id="apiKeyInput" type="text" placeholder="Paste API key di sini...">
    <button class="modal-btn" id="saveApiKeyBtn">Simpan & Mulai</button>
    <div class="modal-note">API key cuma disimpan di HP kamu sendiri (localStorage), gak pernah dikirim ke server mana pun selain langsung ke Google buat nyari lagu.</div>
  </div>
</div>

<div class="auth-modal hide" id="authModal">
  <div class="auth-card">
    <h2 id="authTitle">Login</h2>
    <p id="authDesc">Masuk buat sinkron playlist & history.</p>
    <input id="authUsername" type="text" placeholder="Username">
    <input id="authPassword" type="password" placeholder="Password">
    <button class="btn" id="authSubmit">Login</button>
    <div class="auth-switch">
      <span id="authSwitchText">Belum punya akun?</span>
      <button id="authSwitchBtn">Register</button>
    </div>
  </div>
</div>

<div class="lyrics-overlay hide" id="lyricsOverlay">
  <div class="lyrics-top">
    <img id="lyricsThumb" src="">
    <div class="lyrics-meta">
      <div class="lyrics-title" id="lyricsTitle">—</div>
      <div class="lyrics-artist" id="lyricsArtist">—</div>
    </div>
    <button class="lyrics-close" id="lyricsCloseBtn">✕</button>
  </div>
  <div class="lyrics-body" id="lyricsBody">Mencari lirik...</div>
</div>

<div class="toast" id="toast"></div>

<script src="https://www.youtube.com/iframe_api"></script>
<script>
// ==========================================
// STORAGE
// ==========================================
const YT_API_KEY = "AIzaSyBQUM8tI_hI1y62WDnbibFFBAKRtcEu4iA";

const LS_KEY_API = 'nada_api_key';
const LS_KEY_PLAYLISTS = 'nada_playlists';
const LS_KEY_RECENT = 'nada_recent';
const LS_JWT = 'nada_jwt';
const LS_USER = 'nada_user';

function getApiKey() { return YT_API_KEY; }
function setApiKey(k) { localStorage.setItem(LS_KEY_API, k); }
function getPlaylists() { try { return JSON.parse(localStorage.getItem(LS_KEY_PLAYLISTS)) || []; } catch { return []; } }
function savePlaylists(pl) { localStorage.setItem(LS_KEY_PLAYLISTS, JSON.stringify(pl)); }
function getRecent() { try { return JSON.parse(localStorage.getItem(LS_KEY_RECENT)) || []; } catch { return []; } }
function saveRecent(list) { localStorage.setItem(LS_KEY_RECENT, JSON.stringify(list.slice(0, 20))); }
function getToken() { return localStorage.getItem(LS_JWT) || null; }
function getUser() { try { return JSON.parse(localStorage.getItem(LS_USER)) || null; } catch { return null; } }

// ==========================================
// TOAST
// ==========================================
let toastTimer = null;
function toast(msg, ms) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms || 2200);
}

// ==========================================
// TABS
// ==========================================
document.querySelectorAll('.tab-pill').forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});
function switchView(view) {
  document.querySelectorAll('.tab-pill').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('show', v.id === 'view-' + view));
}

// ==========================================
// API KEY MODAL
// ==========================================
const setupModal = document.getElementById('setupModal');
function openSetup() { setupModal.classList.remove('hide'); document.getElementById('apiKeyInput').value = getApiKey(); }
function closeSetup() { setupModal.classList.add('hide'); }
document.getElementById('settingsBtn').addEventListener('click', openSetup);
document.getElementById('saveApiKeyBtn').addEventListener('click', () => {
  const v = document.getElementById('apiKeyInput').value.trim();
  if (!v) { toast('Isi API key dulu ya'); return; }
  setApiKey(v);
  closeSetup();
  toast('API key disimpan');
});
if (!getApiKey()) openSetup(); else closeSetup();

// ==========================================
// AUTH (USERNAME + PASSWORD)
// ==========================================
let authMode = 'login';

document.getElementById('authSwitchBtn').addEventListener('click', () => {
  authMode = authMode === 'login' ? 'register' : 'login';
  document.getElementById('authTitle').textContent = authMode === 'login' ? 'Login' : 'Register';
  document.getElementById('authSubmit').textContent = authMode === 'login' ? 'Login' : 'Daftar';
  document.getElementById('authSwitchText').textContent = authMode === 'login' ? 'Belum punya akun?' : 'Udah punya akun?';
  document.getElementById('authSwitchBtn').textContent = authMode === 'login' ? 'Register' : 'Login';
});

document.getElementById('authSubmit').addEventListener('click', async () => {
  const username = document.getElementById('authUsername').value.trim();
  const password = document.getElementById('authPassword').value;
  if (!username || !password) { toast('Isi username & password'); return; }

  const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (data.token) {
      localStorage.setItem(LS_JWT, data.token);
      localStorage.setItem(LS_USER, JSON.stringify(data.user));
      document.getElementById('authModal').classList.add('hide');
      renderUserArea();
      toast(authMode === 'login' ? 'Login berhasil' : 'Register berhasil');
      syncFromServer();
    } else {
      toast(data.error || 'Gagal auth');
    }
  } catch (e) {
    toast('Error: ' + e.message);
  }
});

function renderUserArea() {
  const el = document.getElementById('userArea');
  const user = getUser();
  if (user) {
    el.innerHTML = `<div class="user-chip">${escapeHtml(user.username)}</div><button class="auth-btn" id="logoutBtn">Logout</button>`;
    document.getElementById('logoutBtn').addEventListener('click', () => {
      localStorage.removeItem(LS_JWT);
      localStorage.removeItem(LS_USER);
      renderUserArea();
      toast('Logout');
    });
  } else {
    el.innerHTML = `<button class="auth-btn" id="openAuthBtn">Masuk</button>`;
    document.getElementById('openAuthBtn').addEventListener('click', () => {
      document.getElementById('authModal').classList.remove('hide');
    });
  }
}

async function apiFetch(url, options = {}) {
  const token = getToken();
  if (token) options.headers = { ...(options.headers || {}), 'Authorization': 'Bearer ' + token };
  return fetch(url, options);
}

async function syncFromServer() {
  if (!getToken()) return;
  try {
    const [pl, hist] = await Promise.all([
      apiFetch('/api/playlists').then(r => r.json()),
      apiFetch('/api/history').then(r => r.json())
    ]);
    if (Array.isArray(pl)) savePlaylists(pl);
    if (Array.isArray(hist) && hist.length) {
      saveRecent(hist.map(h => ({ id: h.track_id, title: h.title, artist: h.artist, thumb: h.thumb })));
    }
    renderRecent(); renderLibrary(); renderHomePlaylists();
  } catch (e) {}
}

// ==========================================
// YOUTUBE PLAYER + MEDIA SESSION
// ==========================================
let ytPlayer = null;
let ytReady = false;
let currentTrack = null;
let currentQueue = [];
let currentIndex = -1;
let isPlaying = false;
let seekDragging = false;

function onYouTubeIframeAPIReady() {
  const host = document.createElement('div');
  host.id = 'ytplayer';
  document.getElementById('ytplayer-host').appendChild(host);
  ytPlayer = new YT.Player('ytplayer', {
    height: '2', width: '2',
    playerVars: { playsinline: 1, controls: 0, disablekb: 1, modestbranding: 1, rel: 0 },
    events: {
      onReady: () => { ytReady = true; },
      onStateChange: onPlayerStateChange,
      onError: () => toast('Video gak bisa diputer')
    }
  });
}
window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;

function onPlayerStateChange(e) {
  if (e.data === YT.PlayerState.PLAYING) { isPlaying = true; updatePlayPauseIcon(); }
  else if (e.data === YT.PlayerState.PAUSED) { isPlaying = false; updatePlayPauseIcon(); }
  else if (e.data === YT.PlayerState.ENDED) { playNext(); }
}

function updatePlayPauseIcon() {
  const icon = document.getElementById('playIcon');
  icon.innerHTML = isPlaying
    ? '<rect x="6" y="5" width="4" height="14" rx="1"></rect><rect x="14" y="5" width="4" height="14" rx="1"></rect>'
    : '<path d="M8 5l12 7-12 7z"></path>';
}

function fmtTime(sec) {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ':' + String(s).padStart(2, '0');
}

setInterval(() => {
  if (!ytPlayer || !ytReady || !currentTrack || seekDragging) return;
  const cur = ytPlayer.getCurrentTime ? ytPlayer.getCurrentTime() : 0;
  const dur = ytPlayer.getDuration ? ytPlayer.getDuration() : 0;
  document.getElementById('curTime').textContent = fmtTime(cur);
  document.getElementById('durTime').textContent = fmtTime(dur);
  const seekBar = document.getElementById('seekBar');
  if (dur > 0) seekBar.value = (cur / dur) * 100;
}, 500);

// ==========================================
// MEDIA SESSION
// ==========================================
function setupMediaSession(track) {
  if (!('mediaSession' in navigator)) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title || 'Unknown',
      artist: track.artist || 'Unknown',
      album: 'Nada Music',
      artwork: [
        { src: track.thumb, sizes: '512x512', type: 'image/jpeg' },
        { src: track.thumb, sizes: '256x256', type: 'image/jpeg' }
      ]
    });
    navigator.mediaSession.setActionHandler('play', () => { if (ytPlayer && ytPlayer.playVideo) ytPlayer.playVideo(); });
    navigator.mediaSession.setActionHandler('pause', () => { if (ytPlayer && ytPlayer.pauseVideo) ytPlayer.pauseVideo(); });
    navigator.mediaSession.setActionHandler('previoustrack', playPrev);
    navigator.mediaSession.setActionHandler('nexttrack', playNext);
  } catch (e) {}
}
function updateMediaSessionState() {
  if ('mediaSession' in navigator) navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
}

// ==========================================
// PLAYBACK
// ==========================================
function playTrack(track, queue, index) {
  if (!ytReady) { toast('Player masih loading...'); return; }
  currentTrack = track;
  currentQueue = queue || [track];
  currentIndex = index !== undefined ? index : 0;

  ytPlayer.loadVideoById(track.id);
  ytPlayer.playVideo();

  document.getElementById('npThumb').src = track.thumb;
  document.getElementById('npTitle').textContent = track.title;
  document.getElementById('npArtist').textContent = track.artist;
  document.getElementById('nowPlaying').classList.add('show');

  isPlaying = true;
  updatePlayPauseIcon();
  setupMediaSession(track);
  updateMediaSessionState();

  const recent = getRecent().filter((t) => t.id !== track.id);
  recent.unshift(track);
  saveRecent(recent);
  renderRecent();
  highlightPlayingRows();

  if (getToken()) {
    apiFetch('/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trackId: track.id, title: track.title, artist: track.artist, thumb: track.thumb })
    }).catch(() => {});
  }

  // Tampilkan lirik otomatis
  document.getElementById('lyricsOverlay').classList.remove('hide');
  loadLyrics(track);
}

function togglePlayPause() {
  if (!ytPlayer || !currentTrack) return;
  if (isPlaying) ytPlayer.pauseVideo(); else ytPlayer.playVideo();
  isPlaying = !isPlaying;
  updatePlayPauseIcon();
  updateMediaSessionState();
}
function playNext() {
  if (!currentQueue.length) return;
  const next = (currentIndex + 1) % currentQueue.length;
  playTrack(currentQueue[next], currentQueue, next);
}
function playPrev() {
  if (!currentQueue.length) return;
  const prev = (currentIndex - 1 + currentQueue.length) % currentQueue.length;
  playTrack(currentQueue[prev], currentQueue, prev);
}

document.getElementById('playPauseBtn').addEventListener('click', togglePlayPause);
document.getElementById('nextBtn').addEventListener('click', playNext);
document.getElementById('prevBtn').addEventListener('click', playPrev);

const seekBar = document.getElementById('seekBar');
seekBar.addEventListener('input', () => { seekDragging = true; });
seekBar.addEventListener('change', () => {
  if (ytPlayer && currentTrack) {
    const dur = ytPlayer.getDuration ? ytPlayer.getDuration() : 0;
    ytPlayer.seekTo((seekBar.value / 100) * dur, true);
  }
  seekDragging = false;
});

function highlightPlayingRows() {
  document.querySelectorAll('.track-row').forEach((row) => {
    row.classList.toggle('playing', currentTrack && row.dataset.id === currentTrack.id);
  });
}

// ==========================================
// LYRICS OVERLAY
// ==========================================
let lyricsData = null;
let lyricsInterval = null;

document.getElementById('lyricsToggle').addEventListener('click', () => {
  if (!currentTrack) { toast('Pilih lagu dulu'); return; }
  document.getElementById('lyricsOverlay').classList.remove('hide');
  loadLyrics(currentTrack);
});
document.getElementById('lyricsCloseBtn').addEventListener('click', () => {
  document.getElementById('lyricsOverlay').classList.add('hide');
});

function cleanForLyricsSearch(title) {
  return title
    .replace(/\(.*?\)|\[.*?\]/g, ' ')
    .replace(/official\s*(music\s*)?video|official\s*audio|official\s*lyric\s*video|lyrics?\s*video|lyric\s*video|audio\s*only|m\/v|mv\b|hd|4k/gi, ' ')
    .replace(/[-–|].*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeForMatch(s) {
  return (s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}
function wordOverlapScore(a, b) {
  const aw = normalizeForMatch(a).split(' ').filter(Boolean);
  const bw = new Set(normalizeForMatch(b).split(' ').filter(Boolean));
  if (!aw.length || !bw.size) return 0;
  let hit = 0;
  aw.forEach((w) => { if (bw.has(w)) hit++; });
  return hit / aw.length;
}
function pickBestLyricsMatch(list, cleanTitle, artist) {
  let best = null;
  let bestScore = 0;
  for (const cand of list) {
    const titleScore = wordOverlapScore(cleanTitle, cand.trackName);
    const artistScore = wordOverlapScore(artist, cand.artistName);
    const score = titleScore * 0.75 + artistScore * 0.25 + (cand.syncedLyrics ? 0.02 : 0);
    if (score > bestScore) { bestScore = score; best = cand; }
  }
  // Judul harus cukup mirip (bukan asal ambil hasil pertama yang nyasar ke lagu lain)
  return bestScore >= 0.5 ? best : null;
}

async function loadLyrics(track) {
  const body = document.getElementById('lyricsBody');
  document.getElementById('lyricsThumb').src = track.thumb;
  document.getElementById('lyricsTitle').textContent = track.title;
  document.getElementById('lyricsArtist').textContent = track.artist;
  body.textContent = 'Mencari lirik...';
  clearInterval(lyricsInterval);
  lyricsData = null;

  const cleanTitle = cleanForLyricsSearch(track.title);

  try {
    const url = `https://lrclib.net/api/search?track_name=${encodeURIComponent(cleanTitle)}&artist_name=${encodeURIComponent(track.artist)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('status ' + res.status);
    const list = await res.json();

    let best = null;
    if (Array.isArray(list) && list.length) {
      best = pickBestLyricsMatch(list, cleanTitle, track.artist);
    }

    if (best && best.syncedLyrics) {
      lyricsData = parseLRC(best.syncedLyrics);
      if (lyricsData.length) {
        body.innerHTML = lyricsData.map((l, i) => `<div class="lyric-line" data-i="${i}">${escapeHtml(l.text || '♪')}</div>`).join('');
        lyricsInterval = setInterval(() => {
          if (!ytPlayer || !ytReady || !lyricsData) return;
          const cur = ytPlayer.getCurrentTime ? ytPlayer.getCurrentTime() : 0;
          let activeIdx = 0;
          for (let i = 0; i < lyricsData.length; i++) if (lyricsData[i].time <= cur) activeIdx = i;
          document.querySelectorAll('.lyric-line').forEach((e, i) => e.classList.toggle('active-line', i === activeIdx));
        }, 500);
      } else {
        body.textContent = best.plainLyrics || 'Lirik nggak ketemu buat lagu ini.';
      }
    } else if (best && best.plainLyrics) {
      body.textContent = best.plainLyrics;
    } else if (best && best.instrumental) {
      body.textContent = 'Lagu ini instrumental (tanpa lirik).';
    } else {
      body.textContent = 'Lirik nggak ketemu buat lagu ini.';
    }
  } catch (e) {
    body.textContent = 'Gagal ambil lirik. Coba lagi bentar.';
  }
}

function parseLRC(lrc) {
  const lines = lrc.split('\n');
  const out = [];
  for (const line of lines) {
    const m = line.match(/\[(\d+):(\d+\.\d+)\](.*)/);
    if (m) out.push({ time: parseInt(m[1]) * 60 + parseFloat(m[2]), text: m[3].trim() });
  }
  return out;
}

// ==========================================
// SEARCH
// ==========================================
const searchInput = document.getElementById('searchInput');
let searchDebounce = null;
searchInput.addEventListener('input', () => {
  clearTimeout(searchDebounce);
  const q = searchInput.value.trim();
  if (!q) return;
  searchDebounce = setTimeout(() => runSearch(q), 500);
});
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { clearTimeout(searchDebounce); runSearch(searchInput.value.trim()); }
});

async function runSearch(query) {
  if (!query) return;
  const apiKey = getApiKey();
  if (!apiKey) { openSetup(); return; }

  switchView('search');
  const statusEl = document.getElementById('searchStatus');
  const resultsEl = document.getElementById('searchResults');
  resultsEl.innerHTML = '';
  statusEl.innerHTML = '<div class="spinner"></div>';

  try {
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoCategoryId=10&maxResults=20&q=${encodeURIComponent(query)}&key=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.error) {
      statusEl.innerHTML = '';
      resultsEl.innerHTML = `<div class="empty-state"><p>Gagal cari: ${escapeHtml(data.error.message || 'API error')}</p></div>`;
      return;
    }

    const tracks = (data.items || []).map((item) => ({
      id: item.id.videoId,
      title: item.snippet.title,
      artist: item.snippet.channelTitle,
      thumb: item.snippet.thumbnails.medium ? item.snippet.thumbnails.medium.url : item.snippet.thumbnails.default.url
    }));

    statusEl.innerHTML = '';
    if (tracks.length === 0) {
      resultsEl.innerHTML = '<div class="empty-state"><p>Gak ketemu hasil.</p></div>';
      return;
    }
    tracks.forEach((t, i) => resultsEl.appendChild(buildTrackRow(t, tracks, i, true)));
    highlightPlayingRows();
  } catch (err) {
    statusEl.innerHTML = '';
    resultsEl.innerHTML = `<div class="empty-state"><p>Error: ${escapeHtml(err.message)}</p></div>`;
  }
}

function escapeHtml(s) {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

// ==========================================
// TRACK ROW
// ==========================================
function buildTrackRow(track, queue, index, showAdd) {
  const row = document.createElement('div');
  row.className = 'track-row';
  row.dataset.id = track.id;

  const img = document.createElement('img');
  img.className = 'thumb';
  img.src = track.thumb;
  img.loading = 'lazy';
  row.appendChild(img);

  const meta = document.createElement('div');
  meta.className = 'meta';
  meta.innerHTML = `<div class="t">${escapeHtml(track.title)}</div><div class="a">${escapeHtml(track.artist)}</div>`;
  row.appendChild(meta);
  meta.addEventListener('click', () => playTrack(track, queue, index));
  img.addEventListener('click', () => playTrack(track, queue, index));

  if (showAdd) {
    const addBtn = document.createElement('button');
    addBtn.className = 'row-btn';
    addBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
    addBtn.addEventListener('click', (e) => { e.stopPropagation(); showAddToPlaylistPicker(track); });
    row.appendChild(addBtn);
  }
  return row;
}

// ==========================================
// RECENT
// ==========================================
function renderRecent() {
  const el = document.getElementById('recentList');
  const recent = getRecent();
  el.innerHTML = '';
  if (recent.length === 0) {
    el.innerHTML = '<div class="empty-state"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#6f6f78" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg><p>Belum ada lagu yang diputer.<br>Cari lagu dulu lewat kolom search di atas.</p></div>';
    return;
  }
  recent.slice(0, 8).forEach((t, i) => el.appendChild(buildTrackRow(t, recent, i, true)));
}

// ==========================================
// PLAYLISTS
// ==========================================
document.getElementById('newPlaylistBtn').addEventListener('click', () => {
  const name = prompt('Nama playlist baru:');
  if (!name) return;
  const pl = getPlaylists();
  const id = 'pl_' + Date.now();
  pl.push({ id, name, tracks: [] });
  savePlaylists(pl);
  if (getToken()) {
    apiFetch('/api/playlists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, name, tracks: [] })
    }).catch(() => {});
  }
  renderLibrary();
  renderHomePlaylists();
  toast('Playlist dibuat: ' + name);
});

function renderLibrary() {
  const el = document.getElementById('libraryList');
  const pl = getPlaylists();
  el.innerHTML = '';
  if (pl.length === 0) {
    el.innerHTML = '<div class="empty-state"><p>Belum ada playlist. Bikin satu di atas.</p></div>';
    return;
  }
  pl.forEach((p) => {
    const card = document.createElement('div');
    card.className = 'playlist-card';
    card.innerHTML = `<div><div class="pl-name">${escapeHtml(p.name)}</div><div class="pl-count">${p.tracks.length} lagu</div></div>`;
    const openBtn = document.createElement('button');
    openBtn.className = 'row-btn';
    openBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>';
    openBtn.addEventListener('click', () => openPlaylist(p.id));
    card.appendChild(openBtn);
    card.addEventListener('click', (e) => { if (e.target === card) openPlaylist(p.id); });
    el.appendChild(card);
  });
}

function renderHomePlaylists() {
  const el = document.getElementById('homePlaylists');
  const pl = getPlaylists();
  el.innerHTML = '';
  if (pl.length === 0) {
    el.innerHTML = '<div class="empty-state"><p>Belum ada playlist. Buka tab Playlist buat bikin baru.</p></div>';
    return;
  }
  pl.forEach((p) => {
    const card = document.createElement('div');
    card.className = 'playlist-card';
    card.innerHTML = `<div><div class="pl-name">${escapeHtml(p.name)}</div><div class="pl-count">${p.tracks.length} lagu</div></div>`;
    card.addEventListener('click', () => openPlaylist(p.id));
    el.appendChild(card);
  });
}

function openPlaylist(id) {
  const pl = getPlaylists();
  const playlist = pl.find((p) => p.id === id);
  if (!playlist) return;
  const el = document.getElementById('libraryList');
  switchView('library');
  el.innerHTML = '';

  const header = document.createElement('div');
  header.className = 'section-title';
  header.innerHTML = `<span>${escapeHtml(playlist.name)}</span>`;
  const backBtn = document.createElement('button');
  backBtn.className = 'more';
  backBtn.textContent = '← Kembali';
  backBtn.addEventListener('click', renderLibrary);
  header.appendChild(backBtn);
  el.appendChild(header);

  if (playlist.tracks.length === 0) {
    el.innerHTML += '<div class="empty-state"><p>Playlist ini masih kosong. Cari lagu lalu tap tombol + buat nambahin.</p></div>';
    return;
  }
  playlist.tracks.forEach((t, i) => {
    const row = buildTrackRow(t, playlist.tracks, i, false);
    const delBtn = document.createElement('button');
    delBtn.className = 'row-btn';
    delBtn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      playlist.tracks.splice(i, 1);
      savePlaylists(pl);
      if (getToken()) {
        apiFetch('/api/playlists', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(playlist)
        }).catch(() => {});
      }
      openPlaylist(id);
      renderHomePlaylists();
    });
    row.appendChild(delBtn);
    el.appendChild(row);
  });
  highlightPlayingRows();
}

function showAddToPlaylistPicker(track) {
  const pl = getPlaylists();
  if (pl.length === 0) {
    const name = prompt('Belum ada playlist. Bikin nama playlist baru buat lagu ini:');
    if (!name) return;
    const id = 'pl_' + Date.now();
    savePlaylists([{ id, name, tracks: [track] }]);
    if (getToken()) {
      apiFetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, name, tracks: [track] })
      }).catch(() => {});
    }
    renderLibrary();
    renderHomePlaylists();
    toast('Ditambahin ke playlist baru: ' + name);
    return;
  }
  const names = pl.map((p, i) => `${i + 1}. ${p.name}`).join('\n');
  const choice = prompt(`Tambah ke playlist mana? (ketik nomornya)\n${names}\n\nAtau ketik nama baru buat bikin playlist baru.`);
  if (!choice) return;
  const num = parseInt(choice, 10);
  if (!isNaN(num) && pl[num - 1]) {
    pl[num - 1].tracks.push(track);
    savePlaylists(pl);
    if (getToken()) {
      apiFetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pl[num - 1])
      }).catch(() => {});
    }
    toast('Ditambahin ke ' + pl[num - 1].name);
  } else {
    const id = 'pl_' + Date.now();
    pl.push({ id, name: choice, tracks: [track] });
    savePlaylists(pl);
    if (getToken()) {
      apiFetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, name: choice, tracks: [track] })
      }).catch(() => {});
    }
    toast('Playlist baru dibuat: ' + choice);
  }
  renderLibrary();
  renderHomePlaylists();
}

// ==========================================
// SERVICE WORKER
// ==========================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// ==========================================
// INIT
// ==========================================
renderUserArea();
renderRecent();
renderHomePlaylists();
renderLibrary();
if (getToken()) syncFromServer();
</script>
</body>
</html>

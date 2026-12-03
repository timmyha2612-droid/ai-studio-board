// Project sync (Tim, 2 Dec 2026: "save work to the project"). When the board helper (tools/board_server.py, or "Start board.command")
// is running on the Mac, the board's work is kept in the project folder (state/<key>.json), not only in one browser: shot lengths,
// camera keyframes per shot, Size / Level / Move picks, and the kept acting takes. Any browser on that Mac (the local copy at
// localhost:8765 or the GitHub Pages copy) loads it and saves to it. The phone gets what it needs from the computer over its link.
// Without the helper the board works as before, saved in this browser only; the status line under the shot card says which.
// Camera keyframes are read from and written to the editor (?edit) only; other pages keep the server's copy as it is.
const qs = new URLSearchParams(location.search), PHONE = !!qs.get('phone'); if (PHONE) window.__srvUp = false;   // the phone page never saves to the project
const P = window.PROJECT || {}, KEY = P.key || 'previz', SRV = window.__SRV;
const LS = { durations: KEY + '-durations', picks: KEY + '-shot-picks', bases: KEY + '-shot-base', kept: KEY + '-act-kept' };
const STAMP = KEY + '-sync-stamp', PENDING = KEY + '-sync-cams';
const readLS = () => Object.fromEntries(Object.entries(LS).map(([k, key]) => [k, JSON.parse(localStorage.getItem(key) || '{}')]));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const wait = f => new Promise(r => { const t = setInterval(() => { const v = f(); if (v) { clearInterval(t); r(v); } }, 100); });
const status = (cls, text, tip) => { const el = document.getElementById('psync'); if (!el) return; el.className = 'chip ' + cls; el.innerHTML = '<span class="dot"></span>' + text; el.title = tip || ''; };
// is the board helper really there? A plain web server on the same address answers too, but cannot save (it used to be taken for the helper)
const ping = async () => { const c = new AbortController(), t = setTimeout(() => c.abort(), 2500);
  try { const r = await fetch(SRV + '/api/ping', { cache: 'no-store', signal: c.signal }); clearTimeout(t); const j = r.ok ? await r.json() : null; return !!(j && j.ok); } catch (e) { return false; } };
const get = async () => { const c = new AbortController(), t = setTimeout(() => c.abort(), 2500);
  try { const r = await fetch(SRV + '/api/state/' + KEY, { cache: 'no-store', signal: c.signal }); clearTimeout(t); return r.status === 404 ? { stamp: 0, data: {} } : r.ok ? r.json() : null; }
  catch (e) { return null; } };
const put = async data => { const stamp = Date.now(); try { const r = await fetch(SRV + '/api/state/' + KEY, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stamp, data }) });
    if (r.ok) { localStorage.setItem(STAMP, String(stamp)); return true; } } catch (e) {} return false; };
const EDIT = qs.has('edit');
const v = () => window.__th && window.__thExport ? window.__thExport().v : null;

if (!PHONE) (async () => {
  const s = (await ping()) ? await get() : null;
  window.__srvUp = !!s;   // the other parts of the board (Keep, Render MP4) only call the helper when this is true
  if (!s) { status('', 'This browser only', 'Your work is saved in this browser only, and videos go to Downloads. To save into the project folder, open the board by double-clicking Start board.command in the board folder.'); return; }
  const local = readLS(), localStamp = +(localStorage.getItem(STAMP) || 0), d = s.data || {};
  // 1. the server is newer: bring its work into this browser (lengths, picks and takes need a reload to show; cameras do not)
  if (s.stamp > localStamp) {
    const parts = Object.keys(LS).filter(k => d[k] && !same(d[k], local[k]));
    parts.forEach(k => localStorage.setItem(LS[k], JSON.stringify(d[k])));
    if (d.cams) localStorage.setItem(PENDING, JSON.stringify({ v: d.v, cams: d.cams }));
    localStorage.setItem(STAMP, String(s.stamp));
    if (parts.length && sessionStorage.getItem(KEY + '-sync-reloaded') !== String(s.stamp)) { sessionStorage.setItem(KEY + '-sync-reloaded', String(s.stamp)); location.reload(); return; }
  }
  // 2. cameras from the project, into the editor (only when they were made against this same shots.js)
  if (EDIT) { await wait(() => window.__thExport && window.__thImport);
    const pend = JSON.parse(localStorage.getItem(PENDING) || 'null'); localStorage.removeItem(PENDING);
    if (pend && pend.cams && pend.v === v()) window.__thImport(pend.cams); }
  const TIP = 'Your work is saved in the project folder: state/' + KEY + '.json, videos in render/';
  status('ok', 'Saved to project', TIP);
  // 3. from now on, every change is saved to the project (checked every 2 s)
  let last = JSON.stringify(EDIT ? { ...readLS(), ...window.__thExport() } : readLS()), busy = false;
  if (s.stamp <= localStamp && !same(JSON.parse(last), { ...Object.fromEntries(Object.keys(LS).map(k => [k, d[k] || {}])), ...(EDIT ? { v: d.v, cams: d.cams } : {}) })) await put(JSON.parse(last));
  setInterval(async () => { if (busy) return; const now = JSON.stringify(EDIT ? { ...readLS(), ...window.__thExport() } : readLS()); if (now === last) return;
    busy = true; const ok = await put(JSON.parse(now)); busy = false;
    if (ok) { last = now; status('ok', 'Saved to project', TIP + ' · last saved ' + new Date().toLocaleTimeString()); }
    else status('warn', 'Not saving', 'Could not reach the board helper: changes are kept in this browser and saved when it is back. Start it again with Start board.command.'); }, 2000);
})();

// Cloud (Tim, 3 Dec 2026: "all the takes, shots, results should be saved on a cloud, reliable"). Supabase project ai-studio
// (Sydney): a private file bucket "studio" plus three tables (projects, shots, takes), each row and file readable only by the
// signed-in owner. Every act take, phone camera move and post cam move is saved here on its own; generated results and
// finished versions are added by Claude through the board. Open it from any device, share a take with a link that expires.
// Nothing leaves the device before sign-in, and uploads wait in this browser (IndexedDB) until they go through, so a take
// recorded with no signal is sent later instead of lost.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const URL_ = 'https://qoakgzmbhepdmhavmima.supabase.co', KEY_ = 'sb_publishable_8UNE8pQ-9PuOI0-YFj8WwQ_FVZR2Pbw';
// arriving from an invite or reset email: the link signs this browser in; then the person picks their own password once
const FROM_LINK = /type=(invite|recovery|magiclink)/.test(location.hash);
const sb = createClient(URL_, KEY_, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'ai-studio-cloud' } });
const P = window.PROJECT || {}, SLUG = P.key || 'previz', NAME = P.title || SLUG, BUCKET = 'studio';
const KINDS = { act: 'Act take', camera: 'Camera move', postcam: 'Post cam', generation: 'Generated', finish: 'Finished', reference: 'Reference', other: 'Other' };
let needPw = FROM_LINK, user = null, projectId = null, shotIds = {}, pending = 0, listeners = [];
const emit = () => listeners.forEach(f => { try { f(state()); } catch (e) {} });
const state = () => ({ user: user && { id: user.id, email: user.email }, pending, project: projectId });

// ---- the outbox: every save is written here first, then uploaded; survives a closed tab or no signal
const idb = () => new Promise((res, rej) => { const r = indexedDB.open('ai-studio-outbox', 1); r.onupgradeneeded = () => r.result.createObjectStore('q', { keyPath: 'qid', autoIncrement: true });
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const qAll = async () => { const d = await idb(); return new Promise(r => { const q = d.transaction('q').objectStore('q').getAll(); q.onsuccess = () => r(q.result || []); q.onerror = () => r([]); }); };
const qPut = async it => { const d = await idb(); return new Promise(r => { const q = d.transaction('q', 'readwrite').objectStore('q').add(it); q.onsuccess = () => r(q.result); q.onerror = () => r(null); }); };
const qDel = async qid => { const d = await idb(); return new Promise(r => { const t = d.transaction('q', 'readwrite'); t.objectStore('q').delete(qid); t.oncomplete = () => r(); t.onerror = () => r(); }); };

async function ensureProject() {
  if (!user) return null; if (projectId) return projectId;
  let { data } = await sb.from('projects').select('id').eq('slug', SLUG).maybeSingle();
  if (!data) ({ data } = await sb.from('projects').insert({ slug: SLUG, name: NAME }).select('id').single());
  projectId = data && data.id; return projectId;
}
async function ensureShot(key) {
  if (key == null) return null; key = String(key); if (shotIds[key]) return shotIds[key];
  const pid = await ensureProject(); let { data } = await sb.from('shots').select('id').eq('project_id', pid).eq('shot_key', key).maybeSingle();
  if (!data) { const sh = (window.SHOTS || []).find(s => String(s.id) === key); ({ data } = await sb.from('shots').insert({ project_id: pid, shot_key: key, title: sh && (sh.title || sh.purpose) || null }).select('id').single()); }
  return (shotIds[key] = data && data.id);
}
const stamp = () => new Date().toISOString().replace(/[-:]/g, '').replace('T', '_').slice(0, 15);
const extOf = (blob, name) => (name && name.includes('.') ? name.split('.').pop() : (blob.type.split('/')[1] || 'bin').split(';')[0]).replace('quicktime', 'mov');

async function upload(it) {
  const pid = await ensureProject(), sid = await ensureShot(it.shot);
  const file = `${it.kind}_${it.shot != null ? 'S' + it.shot + '_' : ''}${it.stamp}.${it.ext}`;
  const path = `${user.id}/${SLUG}/${it.shot != null ? 'shot-' + it.shot : 'project'}/${it.kind}/${file}`;
  const up = await sb.storage.from(BUCKET).upload(path, it.blob, { contentType: it.blob.type || 'application/octet-stream', upsert: true });
  if (up.error) throw up.error;
  const row = { project_id: pid, shot_id: sid, kind: it.kind, title: it.title || null, storage_path: path, mime: it.blob.type || null, bytes: it.blob.size,
    duration_s: it.dur || null, meta: it.meta || {}, parent_id: it.parent || null, source: it.source || (/(iPhone|Android)/.test(navigator.userAgent) ? 'phone' : 'board') };
  const ins = await sb.from('takes').insert(row).select('id').single(); if (ins.error) throw ins.error;
  return ins.data.id;
}
let flushing = false;
async function flush() {
  if (!user || flushing) return; flushing = true;
  try { const all = await qAll(); pending = all.length; emit();
    for (const it of all) { try { const id = await upload(it); await qDel(it.qid); pending--; emit(); if (it.cb) window.dispatchEvent(new CustomEvent('cloud-saved', { detail: { id, kind: it.kind } })); }
      catch (e) { console.warn('cloud upload waits:', e.message || e); break; } } }
  finally { flushing = false; pending = (await qAll()).length; emit(); }
}
setInterval(flush, 20000); addEventListener('online', flush);

// save a file (Blob) as a take of a shot. kind: act | camera | postcam | generation | finish | reference | other
async function saveFile({ kind = 'other', shot = null, blob, name = '', title = '', dur = null, meta = {}, parent = null, source = null }) {
  if (!blob) return null; await qPut({ kind, shot, blob, ext: extOf(blob, name), stamp: stamp(), title, dur, meta, parent, source, cb: 1 });
  pending++; emit(); flush(); return true;
}
const saveJson = o => saveFile({ ...o, blob: new Blob([JSON.stringify(o.data)], { type: 'application/json' }), name: 'x.json' });

async function list({ shot = null, kinds = null } = {}) {
  if (!user) return []; const pid = await ensureProject(); let q = sb.from('takes').select('*, shots(shot_key)').eq('project_id', pid).order('created_at', { ascending: false }).limit(300);
  if (shot != null) { const sid = await ensureShot(shot); q = q.eq('shot_id', sid); } if (kinds) q = q.in('kind', kinds);
  const { data, error } = await q; if (error) throw error; return data || [];
}
const link = async (path, secs = 3600) => { const { data, error } = await sb.storage.from(BUCKET).createSignedUrl(path, secs); if (error) throw error; return data.signedUrl; };
const blobOf = async path => { const { data, error } = await sb.storage.from(BUCKET).download(path); if (error) throw error; return data; };
const star = (id, on) => sb.from('takes').update({ starred: on }).eq('id', id);

sb.auth.onAuthStateChange((_e, s) => { const was = user && user.id; user = s ? s.user : null; if ((user && user.id) !== was) { projectId = null; shotIds = {}; } emit(); if (user) flush(); });
sb.auth.getSession().then(({ data }) => { user = data.session ? data.session.user : null; emit(); if (user) flush(); });

// camera moves saved from the board's take flow also go to the cloud
const wrapTake = () => { if (!window.__thTake || window.__thTake.__cloud) return !!window.__thTake; const f = window.__thTake;
  window.__thTake = (id, frames) => { const r = f(id, frames); saveJson({ kind: 'camera', shot: id, data: { shot: id, frames }, meta: { frames: frames && frames.length } }); return r; };
  window.__thTake.__cloud = 1; return true; };
const wt = setInterval(() => { if (wrapTake()) clearInterval(wt); }, 500); setTimeout(() => clearInterval(wt), 60000);

// ---- the cloud sheet: sign in, then every take of this project by shot, newest first
const css = `#cloudB{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:60;height:40px;padding:0 14px;border-radius:20px;border:1px solid #fff3;background:#18181bcc;color:#fff;font:600 13px system-ui;backdrop-filter:blur(8px)}
#cloudS{position:fixed;inset:0;z-index:70;background:#0b0b0cf2;color:#fff;font:14px system-ui;display:none;overflow:auto;padding:max(16px,env(safe-area-inset-top)) 16px 40px}
#cloudS .in{max-width:560px;margin:0 auto;display:flex;flex-direction:column;gap:12px}#cloudS h2{margin:4px 0;font:700 22px system-ui}
#cloudS input{height:46px;border-radius:12px;border:1px solid #3a3a3f;background:#1c1c1f;color:#fff;padding:0 12px;font:16px system-ui}
#cloudS button{min-height:44px;border-radius:12px;border:0;background:#2a2a2d;color:#fff;font:600 14px system-ui;padding:0 14px}#cloudS button.go{background:#ff3b30}
#cloudS .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#cloudS .muted{color:#8b8a88;font-size:13px}
#cloudS .tk{background:#18181b;border-radius:14px;padding:10px 12px;display:flex;gap:10px;align-items:center}#cloudS .tk .t{flex:1;min-width:0}
#cloudS .tk .t b{display:block}#cloudS .tk .t span{color:#8b8a88;font-size:12px}#cloudS video{width:100%;max-height:60vh;border-radius:12px;background:#000}
#cloudS .sh{margin-top:8px;font:700 13px system-ui;color:#a9a7a4;text-transform:uppercase;letter-spacing:.04em}`;
const ui = () => {
  if (document.getElementById('cloudB')) return; const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const b = document.createElement('button'); b.id = 'cloudB'; document.body.appendChild(b);
  if (new URLSearchParams(location.search).get('phone')) b.style.display = 'none';   // the phone home has its own Cloud button
  const s = document.createElement('div'); s.id = 'cloudS'; s.innerHTML = '<div class="in"></div>'; document.body.appendChild(s);
  const label = () => { b.textContent = user ? (pending ? `☁ Saving ${pending}...` : '☁ Saved') : '☁ Sign in'; };
  listeners.push(label); label(); b.onclick = () => { s.style.display = 'block'; render(); };
  const close = () => { s.style.display = 'none'; };
  async function render() {
    const In = s.querySelector('.in');
    if (user && needPw) { In.innerHTML = `<h2>Pick your password</h2><div class="muted">You are signed in on this device as ${user.email}. Pick a password so your other devices (your phone) can sign in.</div>
      <input id="cP1" type="password" autocomplete="new-password" placeholder="New password (8 or more characters)"><div class="row"><button class="go" id="cSet">Save password</button><button id="cSkip">Skip</button></div><div class="muted" id="cM"></div>`;
      In.querySelector('#cSkip').onclick = () => { needPw = false; render(); };
      In.querySelector('#cSet').onclick = async () => { const pw = In.querySelector('#cP1').value; const m = t => In.querySelector('#cM').textContent = t;
        if (pw.length < 8) return m('8 or more characters.'); m('...'); const r = await sb.auth.updateUser({ password: pw }); if (r.error) return m(r.error.message);
        needPw = false; render(); }; return; }
    if (!user) { In.innerHTML = `<div class="row"><h2 style="flex:1">Cloud</h2><button id="cX">Close</button></div>
      <div class="muted">Sign in once on each device. Your takes, camera moves and results are kept in your private cloud and only you can see them.</div>
      <input id="cE" type="email" autocomplete="email" placeholder="Email"><input id="cP" type="password" autocomplete="current-password" placeholder="Password">
      <div class="row"><button class="go" id="cIn">Sign in</button><button id="cLink">Email me a sign-in link</button></div>
      <div class="muted">No password yet, or forgot it? Type your email and tap <b>Email me a sign-in link</b>. Open the link on this device: it signs you in and lets you pick a password.</div><div class="muted" id="cM"></div>`;
      In.querySelector('#cX').onclick = close; const m = t => In.querySelector('#cM').textContent = t;
      const go = async up => { const email = In.querySelector('#cE').value.trim(), password = In.querySelector('#cP').value; if (!email || password.length < 8) return m('Email, and a password of 8 or more characters.');
        m('...'); const r = up ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } }) : await sb.auth.signInWithPassword({ email, password });
        if (r.error) return m(/invalid/i.test(r.error.message) ? 'That email and password do not match. If you have not picked a password yet, use Email me a sign-in link.' : r.error.message); if (up && !r.data.session) return m('Check your email and tap the confirm link, then sign in here.'); render(); };
      In.querySelector('#cIn').onclick = () => go(false);
      In.querySelector('#cLink').onclick = async () => { const email = In.querySelector('#cE').value.trim(); if (!email) return m('Type your email first.'); m('...');
        const r = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname + location.search } });
        m(r.error ? r.error.message : 'Sent. Open the email on this device and tap the link (check spam).'); }; return; }
    In.innerHTML = `<div class="row"><h2 style="flex:1">${NAME}</h2><button id="cX">Close</button></div><div class="muted">${user.email} · <span id="cQ"></span> <a href="#" id="cPw" style="color:#a9a7a4">Set password</a> · <a href="#" id="cOut" style="color:#a9a7a4">Sign out</a></div><div id="cL" class="muted">Loading...</div>`;
    In.querySelector('#cX').onclick = close; In.querySelector('#cPw').onclick = e => { e.preventDefault(); needPw = true; render(); }; In.querySelector('#cOut').onclick = async e => { e.preventDefault(); await sb.auth.signOut(); render(); };
    In.querySelector('#cQ').textContent = pending ? `${pending} waiting to upload` : 'all saved';
    let rows = []; try { rows = await list(); } catch (e) { In.querySelector('#cL').textContent = 'Could not load: ' + e.message; return; }
    const L = In.querySelector('#cL'); L.className = ''; if (!rows.length) { L.innerHTML = '<div class="muted">Nothing saved yet. Act a shot, move the camera or use Post cam: each take lands here.</div>'; return; }
    const by = {}; rows.forEach(r => { const k = r.shots ? 'Shot ' + r.shots.shot_key : 'Project'; (by[k] = by[k] || []).push(r); });
    L.innerHTML = Object.entries(by).map(([k, rs]) => `<div class="sh">${k}</div>` + rs.map(r => `<div class="tk" data-id="${r.id}">
      <div class="t"><b>${r.starred ? '★ ' : ''}${KINDS[r.kind] || r.kind}${r.title ? ' · ' + r.title.replace(/</g, '&lt;') : ''}</b><span>${new Date(r.created_at).toLocaleString()} · ${r.source}${r.bytes ? ' · ' + (r.bytes / 1e6).toFixed(1) + ' MB' : ''}${r.duration_s ? ' · ' + (+r.duration_s).toFixed(1) + ' s' : ''}</span></div>
      ${/^video|^image/.test(r.mime || '') ? '<button data-a="play">▶︎</button>' : ''}<button data-a="star">${r.starred ? '★' : '☆'}</button><button data-a="share">Link</button></div>`).join('')).join('');
    L.querySelectorAll('.tk button').forEach(bt => bt.onclick = async () => { const el = bt.closest('.tk'), r = rows.find(x => x.id === el.dataset.id);
      if (bt.dataset.a === 'play') { const u = await link(r.storage_path); const v = el.nextElementSibling && el.nextElementSibling.tagName === 'VIDEO' ? el.nextElementSibling : null;
        if (v) { v.remove(); return; } const n = document.createElement(r.mime.startsWith('image') ? 'img' : 'video'); n.src = u; if (n.tagName === 'VIDEO') { n.controls = true; n.playsInline = true; n.autoplay = true; } else n.style.cssText = 'width:100%;border-radius:12px'; el.after(n); }
      if (bt.dataset.a === 'star') { await star(r.id, !r.starred); render(); }
      if (bt.dataset.a === 'share') { const u = await link(r.storage_path, 7 * 24 * 3600);
        try { if (navigator.share) { await navigator.share({ title: `${NAME} · ${KINDS[r.kind]}`, url: u }); return; } } catch (e) { if (e.name === 'AbortError') return; }
        try { await navigator.clipboard.writeText(u); bt.textContent = 'Copied'; } catch (e) { prompt('Link (works for 7 days):', u); } } });
  }
  window.__cloudOpen = () => { s.style.display = 'block'; render(); };
  if (FROM_LINK) { const go = () => { if (user) { s.style.display = 'block'; render(); } else setTimeout(go, 300); }; go(); }
};
if (document.body) ui(); else addEventListener('DOMContentLoaded', ui);

window.__cloud = { sb, saveFile, saveJson, list, link, blob: blobOf, flush, state, onChange: f => { listeners.push(f); f(state()); }, KINDS, open: () => window.__cloudOpen && window.__cloudOpen() };
window.dispatchEvent(new Event('cloud-ready'));

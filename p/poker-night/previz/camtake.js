// Camera takes (Tim, 2 Dec 2026: "how can i use cam to move around and record as i want").
// Two ways to drive a shot's camera by hand and record the move into that shot's Theatre.js keyframes:
//  - Fly cam (computer, ?edit): drag on the frame to look, W A S D to move, Q / E down and up, scroll for the lens, R to record.
//  - Phone cam: the computer shows a QR code; the phone opens this page with ?phone=CODE, aims with its gyro, moves with thumb pads,
//    and records. The phone streams its camera to the computer live (same Wi-Fi, PeerJS) and sends the finished take there.
// A take is the shot's whole 4 s clip (frames 0 to 96 at 24 fps), played in real time while you move. It replaces that shot's camera
// keyframes in one step: Cmd+Z in the editor or "Undo take" brings the old move back. Roll is not recorded (the camera has no roll key).
const wait = f => new Promise(r => { const t = setInterval(() => { const v = f(); if (v) { clearInterval(t); r(v); } }, 50); });
const THREE = await wait(() => window.__THREE);
await window.__ready;
const qs = new URLSearchParams(location.search), PHONE = qs.get('phone'), EDIT = qs.has('edit');
const P = window.PROJECT || {}, KEY = P.key || 'previz', SH = window.SHOTS, CLIP = 96;
const $ = (tag, css, html) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; return e; };
const V = a => new THREE.Vector3(a[0], a[1], a[2]);
const css = $('style'); css.textContent = `
  .ct-btn { background:#2b2b2f; color:#e8e6e3; border:1px solid #3a3a3f; border-radius:4px; padding:4px 10px; cursor:pointer; font:inherit; }
  .ct-btn.on { background:#d84b3c; border-color:#d84b3c; color:#fff; }
  .ct-bar { width:var(--cw); display:none; gap:8px; align-items:center; flex-wrap:wrap; font-size:12px; color:#8b8a88; }
  .ct-bar.show { display:flex; }
  .ct-bar b { color:#e8e6e3; font-weight:600; }
  .ct-badge { position:absolute; left:10px; top:10px; padding:2px 8px; border-radius:3px; font:600 12px system-ui; color:#fff; background:#0009; pointer-events:none; }
  .ct-badge.rec { background:#d84b3c; }
  .ct-count { position:absolute; inset:0; display:none; align-items:center; justify-content:center; font:700 96px system-ui; color:#fff; text-shadow:0 2px 12px #000; pointer-events:none; }
  .ct-modal { position:fixed; inset:0; background:#000a; display:none; align-items:center; justify-content:center; z-index:99999; }
  .ct-card { background:#1b1b1d; color:#e8e6e3; border-radius:10px; padding:20px; width:340px; font-size:13px; line-height:1.5; }
  .ct-card canvas { width:220px !important; height:220px !important; aspect-ratio:auto !important; background:#fff; border-radius:6px; display:block; margin:10px auto; }
  .ct-url { word-break:break-all; color:#8b8a88; font-size:11px; }
  .ct-frame { position:relative; width:var(--cw); line-height:0; flex:none; } .ct-frame canvas { width:100%; }
`; document.head.appendChild(css);

// ---------- the rig: a hand-held camera position, an aim, a lens ----------
const rig = { p: new THREE.Vector3(), q: new THREE.Quaternion(), lens: 50, dist: 1, id: SH[0].id, top: false };
const live = window.__live = { id: null, p: new THREE.Vector3(), q: new THREE.Vector3(), lens: 50,
  get() { return { p: this.p.clone(), q: this.q.clone(), lens: this.lens }; } };
const startPose = id => {   // the shot's camera at the start of its clip, as the editor has it now
  const s = SH.find(x => x.id === id); const keep = live.id; live.id = null;
  let c = window.__thStart && window.__thStart(id);
  if (!c) { window.__thPos = 0; const k = window.__camAt(s, 0); c = { p: k.p.toArray(), q: k.q.toArray(), lens: k.lens }; }
  live.id = keep; return c; };
const aimFrom = (p, q) => { const m = new THREE.Matrix4(), dir = q.clone().sub(p), top = Math.abs(dir.x) + Math.abs(dir.z) < 1e-3 * dir.length();
  m.lookAt(p, q, top ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0)); return new THREE.Quaternion().setFromRotationMatrix(m); };
const setShot = (id, c) => { rig.id = id; c = c || startPose(id); rig.p.copy(V(c.p)); rig.dist = Math.max(0.05, V(c.p).distanceTo(V(c.q))); rig.lens = c.lens;
  rig.q.copy(aimFrom(V(c.p), V(c.q))); const d = V(c.q).sub(V(c.p)); rig.top = Math.abs(d.y) > 0.97 * d.length(); };
const pose = q => { const f = new THREE.Vector3(0, 0, -1).applyQuaternion(q || rig.q); return { p: rig.p.toArray(), q: rig.p.clone().addScaledVector(f, rig.dist).toArray(), lens: rig.lens }; };
const showPose = c => { live.p.copy(V(c.p)); live.q.copy(V(c.q)); live.lens = c.lens; };
const R6 = a => a.map(x => +x.toFixed(4));

// a take: one pose per clip frame; gaps (a slow frame) are filled from the frame before; then optional smoothing
const SMOOTH = { Off: 0, Light: 2, Heavy: 5 };
function finishTake(frames, smooth) {
  const out = []; for (let n = 0; n <= CLIP; n++) out[n] = frames[Math.min(n, CLIP - 1)] || out[n - 1] || frames.find(Boolean);
  const w = SMOOTH[smooth] ?? 2; if (!w) return out.map(f => [R6(f.p), R6(f.q), +f.lens.toFixed(2)]);
  return out.map((_, n) => { const acc = { p: [0, 0, 0], q: [0, 0, 0], lens: 0 }; let c = 0;
    for (let i = Math.max(0, n - w); i <= Math.min(CLIP, n + w); i++) { const f = out[i]; for (let j = 0; j < 3; j++) { acc.p[j] += f.p[j]; acc.q[j] += f.q[j]; } acc.lens += f.lens; c++; }
    return [R6(acc.p.map(x => x / c)), R6(acc.q.map(x => x / c)), +(acc.lens / c).toFixed(2)]; }); }

// ---------- the clock: loops the shot's 4 s clip; a countdown, then a recording pass ----------
const clock = { t0: performance.now(), rec: null };   // rec: { phase: 'count' | 'rec', at, frames: [] }
const clipN = now => { const r = clock.rec; if (r && r.phase === 'count') return 0; if (r) return Math.floor((now - r.at) / 1000 * 24); return Math.floor((now - clock.t0) / 1000 * 24) % CLIP; };
const startRec = () => { clock.rec = { phase: 'count', at: performance.now() + 3000, frames: [] }; };

// ---------- the overlay on the frame ----------
const canvas = document.getElementById('c'); const wrap = $('div'); wrap.className = 'ct-frame'; canvas.parentNode.insertBefore(wrap, canvas); wrap.appendChild(canvas);
const badge = $('div'); badge.className = 'ct-badge'; badge.style.display = 'none'; const count = $('div'); count.className = 'ct-count'; wrap.append(badge, count);
const overlay = (n, label) => { const r = clock.rec; badge.style.display = label || (r && r.phase === 'rec') ? '' : 'none';
  if (r && r.phase === 'count') { const left = Math.ceil((r.at - performance.now()) / 1000); count.style.display = 'flex'; count.textContent = left; }
  else count.style.display = 'none';
  badge.classList.toggle('rec', !!(r && r.phase === 'rec')); badge.textContent = r && r.phase === 'rec' ? `REC  ${(n / 24).toFixed(1)} / 4.0 s` : label || ''; };

if (PHONE) phoneMode(); else desktopMode();

// =====================================================================================================================
function desktopMode() {
  const controls = document.getElementById('controls'); if (!controls) return;
  const flyB = $('button'); flyB.className = 'ct-btn'; flyB.textContent = 'Fly cam'; flyB.title = 'Move the camera by hand and record a take into this shot (needs ?edit)';
  const phB = $('button'); phB.className = 'ct-btn'; phB.textContent = 'Phone cam'; phB.title = 'Use your phone as the camera (gyro and thumb pads)';
  controls.insertBefore(phB, document.getElementById('tc')); controls.insertBefore(flyB, phB);
  const bar = $('div'); bar.className = 'ct-bar'; controls.after(bar);
  bar.innerHTML = `<span id="ctHelp"></span><span style="margin-left:auto">Smooth <select id="ctSmooth" class="ct-btn" style="padding:1px 4px"><option>Off</option><option selected>Light</option><option>Heavy</option></select></span>
    <button class="ct-btn" id="ctRec">Record (R)</button><button class="ct-btn" id="ctUndo" style="display:none">Undo take</button>`;
  const help = bar.querySelector('#ctHelp'), smoothSel = bar.querySelector('#ctSmooth'), recB = bar.querySelector('#ctRec'), undoB = bar.querySelector('#ctUndo');
  smoothSel.value = localStorage.getItem(KEY + '-ct-smooth') || 'Light'; smoothSel.onchange = () => localStorage.setItem(KEY + '-ct-smooth', smoothSel.value);
  const needEdit = () => { if (EDIT) return false; if (confirm('Recording a take writes keyframes in the camera editor. Open the editor (?edit) now?')) location.search = '?edit'; return true; };
  const activeId = () => (window.__th ? window.__th.active : window.__shotAt(0).id);
  let mode = null, lastSaved = null;   // mode: 'fly' | 'phone'
  const say = t => { help.innerHTML = t; };
  const enter = m => { window.__stopPlay(); mode = m; bar.classList.add('show'); flyB.classList.toggle('on', m === 'fly'); phB.classList.toggle('on', m === 'phone');
    if (m === 'fly') { setShot(activeId()); live.id = rig.id; clock.t0 = performance.now();
      say('<b>Fly cam</b> · drag on the frame to look · W A S D move · Q / E down, up · scroll: lens · Shift fast, Alt slow · R record · Esc stop'); }
    recB.style.display = m === 'fly' ? '' : 'none'; };
  const leave = () => { mode = null; live.id = null; clock.rec = null; bar.classList.toggle('show', !!lastSaved); flyB.classList.remove('on'); phB.classList.remove('on'); overlay(0, '');
    if (window.__th) window.__thSync(SH.find(s => s.id === (lastSaved || activeId())).f[0]); };
  flyB.onclick = () => { if (needEdit()) return; mode === 'fly' ? leave() : enter('fly'); };
  recB.onclick = () => { if (mode === 'fly' && !clock.rec) startRec(); };
  undoB.onclick = () => { if (lastSaved && window.__thUndoTake(lastSaved)) { say(`Take on shot ${lastSaved} undone: the old move is back.`); undoB.style.display = 'none'; lastSaved = null; } };
  const saveTake = (id, frames) => { try { window.__thTake(id, frames); lastSaved = id; undoB.style.display = ''; bar.classList.add('show');
      say(`<b>Take saved to shot ${id}.</b> It is now that shot's camera keyframes (refine them in the timeline). Undo take or Cmd+Z brings the old move back.`); return true; }
    catch (e) { console.error(e); say('Could not write the take: ' + e.message); return false; } };

  // fly controls: keys and mouse (only while flying)
  const keys = new Set(); let drag = null;
  addEventListener('keydown', e => { if (mode !== 'fly') return; const t = e.composedPath()[0]; if (t && /INPUT|SELECT|TEXTAREA/.test(t.tagName)) return;
    const k = e.key.toLowerCase(); if ('wasdqe'.includes(k) && k.length === 1) { keys.add(k); e.preventDefault(); e.stopPropagation(); }
    if (e.key === 'Shift' || e.key === 'Alt') keys.add(e.key); if (k === 'r' && !e.repeat) { recB.click(); e.preventDefault(); e.stopPropagation(); }
    if (e.key === 'Escape') { clock.rec ? (clock.rec = null) : leave(); } }, true);
  addEventListener('keyup', e => { keys.delete(e.key.toLowerCase()); keys.delete(e.key); }, true);
  addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointerdown', e => { if (mode !== 'fly') return; drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); e.preventDefault(); });
  canvas.addEventListener('pointermove', e => { if (mode !== 'fly' || !drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY };
    const k = 0.0035 * Math.min(1, 40 / rig.lens) * (keys.has('Alt') ? 0.3 : 1);   // longer lens, finer aim
    const yaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -dx * k), pitch = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -dy * k);
    rig.q.premultiply(yaw).multiply(pitch); const f = new THREE.Vector3(0, 0, -1).applyQuaternion(rig.q);
    if (Math.abs(f.y) > 0.999) rig.q.multiply(pitch.invert()); });   // never past straight up or down
  canvas.addEventListener('pointerup', () => { drag = null; });
  canvas.addEventListener('wheel', e => { if (mode !== 'fly') return; e.preventDefault(); rig.lens = Math.max(10, Math.min(300, rig.lens * Math.exp(-e.deltaY * 0.0015))); }, { passive: false });

  // the loop: move the rig, show it, record it, draw the shot's clip frame
  let last = performance.now();
  const tick = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (mode === 'fly') {
      const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(rig.q), right = new THREE.Vector3(1, 0, 0).applyQuaternion(rig.q);
      if (!rig.top) { fwd.y = 0; right.y = 0; } fwd.normalize(); right.normalize();
      const sp = rig.dist * 0.5 * dt * (keys.has('Shift') ? 3 : keys.has('Alt') ? 0.25 : 1);
      if (keys.has('w')) rig.p.addScaledVector(fwd, sp); if (keys.has('s')) rig.p.addScaledVector(fwd, -sp);
      if (keys.has('d')) rig.p.addScaledVector(right, sp); if (keys.has('a')) rig.p.addScaledVector(right, -sp);
      if (keys.has('e')) rig.p.y += sp * 0.7; if (keys.has('q')) rig.p.y = Math.max(0.01, rig.p.y - sp * 0.7);
      const c = pose(); showPose(c); live.id = rig.id;
      const r = clock.rec; if (r && r.phase === 'count' && now >= r.at) { r.phase = 'rec'; r.at = now; }
      let n = clipN(now);
      if (r && r.phase === 'rec') { if (n >= CLIP) { const fr = finishTake(r.frames, smoothSel.value); clock.rec = null; const id = rig.id; leave(); saveTake(id, fr); n = 0; }
        else r.frames[n] = c; }
      if (mode === 'fly') { window.__clipFrame(rig.id, Math.min(CLIP - 1, n), false); overlay(n, `FLY · shot ${rig.id} · ${Math.round(rig.lens)} mm`); }
    }
    requestAnimationFrame(tick); };
  requestAnimationFrame(tick);

  // ---------- phone link ----------
  const modal = $('div'); modal.className = 'ct-modal'; modal.innerHTML = `<div class="ct-card"><b style="font-size:15px">Phone cam</b>
    <div>Scan with your phone's camera (same Wi-Fi as this computer). Tap Start on the phone and allow motion.</div><div id="ctQR"></div>
    <div class="ct-url" id="ctUrl"></div><div id="ctState" style="margin-top:8px;color:#8b8a88">Starting the link...</div>
    <div style="display:flex;gap:8px;margin-top:12px"><button class="ct-btn" id="ctClose" style="margin-left:auto">Close</button></div></div>`;
  document.body.appendChild(modal);
  const mState = modal.querySelector('#ctState'); modal.querySelector('#ctClose').onclick = () => { modal.style.display = 'none'; };
  let peer = null, conn = null, seen = 0;
  const phoneUrl = code => { const base = (location.protocol === 'https:' ? location.href.split(/[?#]/)[0] : (P.phoneUrl || location.href.split(/[?#]/)[0])); return base + '?phone=' + code; };
  phB.onclick = async () => { if (needEdit()) return; modal.style.display = 'flex'; if (peer) return; await load('vendor/camtake/peerjs.min.js'); await load('vendor/camtake/qrcode.js'); link(); };
  const link = () => {
    let code = localStorage.getItem(KEY + '-phonecode'); if (!code) { code = Math.random().toString(36).slice(2, 8); localStorage.setItem(KEY + '-phonecode', code); }
    peer = new window.peerjs.Peer('ais-' + KEY + '-' + code);
    peer.on('open', () => { const url = phoneUrl(code); const qr = window.qrcode(0, 'M'); qr.addData(url); qr.make();
      const box = modal.querySelector('#ctQR'); box.innerHTML = qr.createImgTag(6, 8); const img = box.querySelector('img'); img.style.cssText = 'display:block;margin:10px auto;border-radius:6px;width:220px;height:220px';
      modal.querySelector('#ctUrl').textContent = url;
      mState.textContent = location.protocol === 'https:' || P.phoneUrl ? 'Waiting for the phone...' : 'Waiting for the phone... (the phone opens the online copy; keep shots.js the same in both)'; });
    peer.on('error', e => { console.warn('phone link', e.type, e); if (e.type === 'unavailable-id') { localStorage.removeItem(KEY + '-phonecode'); peer.destroy(); peer = null; mState.textContent = 'Code in use, making a new one...'; setTimeout(link, 300); }
      else mState.textContent = 'Link problem: ' + e.type + ' (check the internet connection, then reload)'; });
    peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
    peer.on('connection', c => { conn = c; c.on('open', () => { mState.textContent = 'Phone connected.'; flyB.classList.remove('on'); enter('phone');
        say('<b>Phone cam connected.</b> Aim and move with the phone; press Record on the phone. The take lands on the shot the phone has open.'); setTimeout(() => { modal.style.display = 'none'; }, 900); });
      c.on('data', onPhone); c.on('close', () => { if (conn === c) { conn = null; if (mode === 'phone') leave(); mState.textContent = 'Phone left. Scan again to reconnect.'; say('Phone disconnected.'); } }); });
  };
  const send = m => { if (conn && conn.open) conn.send(m); };
  function onPhone(m) {
    if (!m || !m.t) return;
    if (m.t === 'shot') { if (mode !== 'phone') enter('phone'); live.id = null; if (window.__th) window.__thSync(SH.find(s => s.id === m.id).f[0]); send({ t: 'start', id: m.id, c: startPose(m.id), shots: SH.map(s => s.id) }); }
    if (m.t === 'pose') { if (mode !== 'phone') enter('phone'); seen = performance.now(); showPose(m.c); live.id = m.id; window.__clipFrame(m.id, Math.max(0, Math.min(CLIP - 1, m.n)), false);
      overlay(m.n, m.rec ? null : `PHONE · shot ${m.id} · ${Math.round(m.c.lens)} mm`); if (m.rec) { badge.style.display = ''; badge.classList.add('rec'); badge.textContent = `REC  ${(m.n / 24).toFixed(1)} / 4.0 s`; } }
    if (m.t === 'take') { live.id = null; const ok = saveTake(m.id, finishTake(m.frames.map(f => f && { p: f[0], q: f[1], lens: f[2] }), m.smooth));
      send({ t: 'saved', id: m.id, ok }); if (window.__th) window.__thSync(SH.find(s => s.id === m.id).f[0]); }
    if (m.t === 'undo') { const ok = !!(lastSaved && window.__thUndoTake(lastSaved)); if (ok) { say(`Take on shot ${lastSaved} undone.`); undoB.style.display = 'none'; lastSaved = null; } send({ t: 'undone', ok }); }
  }
  setInterval(() => { if (mode === 'phone' && live.id && performance.now() - seen > 1500) { live.id = null; overlay(0, ''); if (window.__th) window.__thSync(SH.find(s => s.id === (lastSaved || activeId())).f[0]); } }, 500);
}

// =====================================================================================================================
function phoneMode() {
  document.body.classList.remove('editing'); document.body.classList.add('phone');
  const st = $('style'); st.textContent = `
    body.phone { display:block !important; height:100dvh; overflow:hidden; touch-action:none; -webkit-user-select:none; user-select:none; }
    body.phone #side, body.phone .split, body.phone #keys, body.phone #controls, body.phone #bar, body.phone .ct-bar { display:none !important; }
    body.phone #stage { position:fixed; inset:0; padding:0; display:flex; align-items:center; justify-content:center; --cw:min(100vw, calc(100dvh * 0.5625)); }
    body.phone canvas { border-radius:0; }
    .ph { position:fixed; z-index:10; color:#fff; font:13px system-ui; }
    .ph button, .ph select { font:600 14px system-ui; color:#fff; background:#000a; border:1px solid #fff4; border-radius:8px; padding:8px 12px; }
    .ph-pad { width:120px; height:120px; border-radius:50%; background:#0006; border:1px solid #fff4; position:relative; touch-action:none; }
    .ph-pad.tall { width:64px; height:150px; border-radius:32px; }
    .ph-knob { position:absolute; left:50%; top:50%; width:44px; height:44px; margin:-22px 0 0 -22px; border-radius:50%; background:#fffc; pointer-events:none; }
    .ph-rec { width:74px; height:74px; border-radius:50% !important; background:#d84b3c !important; border:4px solid #fff !important; padding:0 !important; }
    .ph-rec.on { border-radius:14px !important; }
    #phStart { position:fixed; inset:0; z-index:20; background:#111e; color:#fff; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; text-align:center; padding:30px; font:15px system-ui; }
  `; document.head.appendChild(st);
  const top = $('div'); top.className = 'ph'; top.style.cssText = 'left:0;right:0;top:0;padding:10px;padding-top:max(10px,env(safe-area-inset-top));display:flex;gap:8px;align-items:center;background:linear-gradient(#000a,#0000)';
  top.innerHTML = `<button id="phPrev">&lsaquo;</button><b id="phShot" style="font-size:16px">#1</b><button id="phNext">&rsaquo;</button>
    <span id="phLink" style="margin-left:auto;font-size:12px;opacity:.8">linking...</span><button id="phReset" title="Back to the shot's start camera">Reset</button>`;
  const bot = $('div'); bot.className = 'ph'; bot.style.cssText = 'left:0;right:0;bottom:0;padding:12px 14px;padding-bottom:max(14px,env(safe-area-inset-bottom));background:linear-gradient(#0000,#000b)';
  bot.innerHTML = `<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><span>Lens</span><input id="phLens" type="range" min="0" max="1" step="0.001" style="flex:1">
      <b id="phMm" style="width:52px;text-align:right">50 mm</b></div>
    <div style="display:flex;align-items:flex-end;justify-content:space-between">
      <div><div class="ph-pad" id="phMove"><div class="ph-knob"></div></div><div style="font-size:11px;opacity:.7;margin-top:4px;text-align:center">move</div></div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:8px"><select id="phSmooth"><option>Off</option><option selected>Light</option><option>Heavy</option></select>
        <button class="ph-rec" id="phRec" aria-label="Record"></button><button id="phAim">Re-centre</button></div>
      <div><div class="ph-pad tall" id="phLift"><div class="ph-knob"></div></div><div style="font-size:11px;opacity:.7;margin-top:4px;text-align:center">up / down</div></div></div>
    <div id="phMsg" style="text-align:center;margin-top:8px;font-size:12px;opacity:.85;min-height:16px"></div>`;
  const start = $('div'); start.id = 'phStart';
  start.innerHTML = `<b style="font-size:20px">${(P.title || 'Previz')} · phone cam</b><div>Hold the phone upright like a camera. Tilt and turn it to aim, left pad to move, right pad for height.
    Record plays the shot's 4 s clip while you move, then sends the take to your computer.</div><button id="phGo" style="font:600 17px system-ui;padding:12px 26px;border-radius:10px;border:0;background:#d84b3c;color:#fff">Start</button><div id="phWhy" style="opacity:.7;font-size:13px"></div>`;
  document.body.append(top, bot, start);
  const g = id => document.getElementById(id), msg = t => { g('phMsg').textContent = t; };
  const ids = SH.map(s => s.id); let idx = 0;

  // gyro: device orientation to a camera quaternion (the standard three.js method), relative to where you held the phone at Re-centre
  const zee = new THREE.Vector3(0, 0, 1), eul = new THREE.Euler(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(-Math.sqrt(.5), 0, 0, Math.sqrt(.5));
  let dev = null, devRef = null, base = new THREE.Quaternion(), gyro = false;
  const devQuat = o => { const d = THREE.MathUtils.degToRad, so = d((screen.orientation && screen.orientation.angle) || window.orientation || 0);
    const q = new THREE.Quaternion(); eul.set(d(o.beta || 0), d(o.alpha || 0), -d(o.gamma || 0), 'YXZ'); q.setFromEuler(eul); q.multiply(q1); q.multiply(q0.setFromAxisAngle(zee, -so)); return q; };
  addEventListener('deviceorientation', e => { if (e.alpha == null && e.beta == null) return; gyro = true; dev = devQuat(e); if (!devRef) devRef = dev.clone(); });
  const camQuat = () => { const q = base.clone(); if (dev && devRef) q.multiply(devRef.clone().invert().multiply(dev)); return q; };
  const recentre = () => { base.copy(camQuat()); devRef = dev ? dev.clone() : null; };   // keep the current aim, re-zero the phone
  // lens slider: 12 to 200 mm on a log scale
  const toMm = v => Math.round(12 * Math.pow(200 / 12, v)), toV = mm => Math.log(mm / 12) / Math.log(200 / 12);
  g('phLens').oninput = e => { rig.lens = toMm(+e.target.value); };
  const pad = (el, cb) => { const k = el.querySelector('.ph-knob'); let id = null, cx = 0, cy = 0; const R = el.classList.contains('tall') ? 50 : 40;
    const mv = e => { if (e.pointerId !== id) return; let x = el.classList.contains('tall') ? 0 : e.clientX - cx, y = e.clientY - cy; const l = Math.hypot(x, y); if (l > R) { x *= R / l; y *= R / l; }
      k.style.transform = `translate(${x}px,${y}px)`; cb(x / R, y / R); };
    el.addEventListener('pointerdown', e => { id = e.pointerId; el.setPointerCapture(id); const b = el.getBoundingClientRect(); cx = b.left + b.width / 2; cy = b.top + b.height / 2; mv(e); });
    el.addEventListener('pointermove', mv); const up = e => { if (e.pointerId !== id) return; id = null; k.style.transform = ''; cb(0, 0); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); };
  let mx = 0, my = 0, ly = 0; pad(g('phMove'), (x, y) => { mx = x; my = y; }); pad(g('phLift'), (x, y) => { ly = y; });

  // link to the computer
  let conn = null;
  const send = m => { if (conn && conn.open) conn.send(m); };
  const openShot = i => { idx = (i + ids.length) % ids.length; const id = ids[idx]; g('phShot').textContent = '#' + id; clock.rec = null; g('phRec').classList.remove('on');
    if (conn && conn.open) send({ t: 'shot', id }); else useStart(id, null); };
  const useStart = (id, c) => { setShot(id, c); base.copy(rig.q); devRef = dev ? dev.clone() : null; g('phLens').value = toV(rig.lens); clock.t0 = performance.now(); };
  g('phPrev').onclick = () => openShot(idx - 1); g('phNext').onclick = () => openShot(idx + 1);
  g('phReset').onclick = () => openShot(idx); g('phAim').onclick = () => { recentre(); msg('Re-centred: hold the phone where it is comfortable.'); };
  g('phRec').onclick = () => { if (clock.rec) { clock.rec = null; g('phRec').classList.remove('on'); msg('Take stopped, nothing sent.'); return; }
    if (!(conn && conn.open)) { msg('Not linked to the computer yet: open Phone cam there and scan again.'); return; }
    startRec(); g('phRec').classList.add('on'); msg(''); };
  const linkUp = async () => { await load('vendor/camtake/peerjs.min.js'); const peer = new window.peerjs.Peer();
    peer.on('open', () => { const c = peer.connect('ais-' + KEY + '-' + PHONE, { reliable: true });
      c.on('open', () => { conn = c; g('phLink').textContent = '● linked'; g('phLink').style.color = '#6fdc8c'; send({ t: 'shot', id: ids[idx] }); });
      c.on('data', m => { if (m.t === 'start' && m.id === ids[idx]) useStart(m.id, m.c);
        if (m.t === 'saved') msg(m.ok ? `Take saved to shot ${m.id} on the computer.` : 'The computer could not save the take.');
        if (m.t === 'undone') msg(m.ok ? 'Take undone.' : 'Nothing to undo.'); });
      c.on('close', () => { conn = null; g('phLink').textContent = 'not linked'; g('phLink').style.color = ''; });
      setTimeout(() => { if (!conn) g('phLink').textContent = 'no computer: open Phone cam there'; }, 6000); });
    peer.on('error', e => { g('phLink').textContent = 'link problem: ' + e.type; }); };
  g('phGo').onclick = async () => {
    try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) { const p = await DeviceOrientationEvent.requestPermission(); if (p !== 'granted') throw new Error('denied'); } }
    catch (e) { g('phWhy').textContent = 'Motion access was refused: you can still aim with the pads. Allow motion in Safari settings and reload to use the gyro.'; }
    start.style.display = 'none'; setTimeout(() => { if (!gyro) msg('No gyro on this device: the camera stays on its aim.'); }, 1500); };
  useStart(ids[0], null); linkUp();

  // the loop
  let last = performance.now(), sent = 0;
  const tick = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now;
    rig.q.copy(camQuat());
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(rig.q), right = new THREE.Vector3(1, 0, 0).applyQuaternion(rig.q);
    if (!rig.top) { fwd.y = 0; right.y = 0; } fwd.normalize(); right.normalize();
    const sp = rig.dist * 0.5 * dt; rig.p.addScaledVector(fwd, -my * sp).addScaledVector(right, mx * sp); rig.p.y = Math.max(0.01, rig.p.y - ly * sp * 0.7);
    const c = pose(rig.q); showPose(c); live.id = rig.id; g('phMm').textContent = Math.round(rig.lens) + ' mm';
    const r = clock.rec; if (r && r.phase === 'count' && now >= r.at) { r.phase = 'rec'; r.at = now; }
    let n = clipN(now);
    if (r && r.phase === 'rec') { if (n >= CLIP) { const frames = Array.from({ length: CLIP }, (_, i) => r.frames[i] ? [r.frames[i].p, r.frames[i].q, r.frames[i].lens] : null); clock.rec = null; g('phRec').classList.remove('on');
        send({ t: 'take', id: rig.id, frames, smooth: g('phSmooth').value }); msg('Sending the take...'); n = 0; clock.t0 = now; }
      else r.frames[n] = c; }
    window.__clipFrame(rig.id, Math.min(CLIP - 1, n), false); overlay(n, '');
    if (now - sent > 33) { sent = now; send({ t: 'pose', id: rig.id, n: Math.min(CLIP - 1, n), c: { p: R6(c.p), q: R6(c.q), lens: +c.lens.toFixed(2) }, rec: !!(clock.rec && clock.rec.phase === 'rec') }); }
    requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}

function load(src) { return new Promise((res, rej) => { if (document.querySelector(`script[src="${src}"]`)) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }

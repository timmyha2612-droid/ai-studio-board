// Camera takes (Tim, 2 Dec 2026: "how can i use cam to move around and record as i want"; v2 the same day: half-screen joysticks,
// FPS-style settings, free-length recording and picking the part of the take to keep).
// Two ways to drive a shot's camera by hand and record the move into that shot's Theatre.js keyframes:
//  - Fly cam (computer, ?edit): W A S D to move, the arrow keys to pan and tilt (or drag on the frame), Q / E down and up, scroll for
//    the lens, R to start and stop. A game controller (PS5 and the like) works too: sticks move and look, L2 / R2 down and up,
//    L1 / R1 lens, Cross start and stop.
//  - Phone cam: the computer shows a QR code; the phone opens this page with ?phone=CODE, aims with its gyro, the left half of the
//    screen is the move stick, the right half is height (up / down) and turn (left / right). It streams to the computer live (PeerJS).
// Recording runs as long as you like (up to 60 s) while the shot's 4 s clip loops. Then you pick the part to keep on a strip: drag
// the window, drag its ends to change its length (a longer or shorter part is played faster or slower to fill the shot's 4 s clip),
// preview it against the action, and send it. It replaces the shot's camera keyframes (97 keys, one per frame); "Undo take" puts
// the old move back. Roll is not recorded (the camera has no roll key). Settings (sensitivity, speed, smoothing) are kept per browser.
const wait = f => new Promise(r => { const t = setInterval(() => { const v = f(); if (v) { clearInterval(t); r(v); } }, 50); });
const THREE = await wait(() => window.__THREE);
await window.__ready;
const qs = new URLSearchParams(location.search), PHONE = qs.get('phone'), EDIT = qs.has('edit');
let LINK = PHONE && PHONE !== 'solo' ? PHONE : (PHONE && localStorage.getItem(((window.PROJECT || {}).key || 'previz') + '-phone-code')) || '';
const P = window.PROJECT || {}, KEY = P.key || 'previz', SH = window.SHOTS, CLIP = window.__CLIP || 96, MAXK = 60 * 24;
const $ = (tag, css, html) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; return e; };
const V = a => new THREE.Vector3(a[0], a[1], a[2]);
const R6 = a => a.map(x => +(+x).toFixed(4));
const css = $('style'); css.textContent = `
  .ct-btn { background:#2b2b2f; color:#e8e6e3; border:1px solid #3a3a3f; border-radius:4px; padding:4px 10px; cursor:pointer; font:inherit; }
  .ct-btn.on { background:#d84b3c; border-color:#d84b3c; color:#fff; }
  .ct-bar { width:100%; display:none; gap:8px; align-items:center; flex-wrap:wrap; font-size:12px; color:#8b8a88; }
  .ct-bar #ctHelp { flex:1 1 100%; order:2; }   /* the buttons sit on the first line, always in view; the help text goes under them */
  .ct-bar.show { display:flex; }
  .ct-bar b { color:#e8e6e3; font-weight:600; }
  .ct-badge { position:absolute; left:10px; top:10px; padding:2px 8px; border-radius:3px; font:600 12px system-ui; color:#fff; background:#0009; pointer-events:none; line-height:1.5; }
  .ct-badge.rec { background:#d84b3c; }
  .ct-count { position:absolute; inset:0; display:none; align-items:center; justify-content:center; font:700 96px system-ui; color:#fff; text-shadow:0 2px 12px #000; pointer-events:none; }
  .ct-modal { position:fixed; inset:0; background:#000a; display:none; align-items:center; justify-content:center; z-index:99999; }
  .ct-card { background:#1b1b1d; color:#e8e6e3; border-radius:10px; padding:20px; width:340px; font-size:13px; line-height:1.5; }
  .ct-url { word-break:break-all; color:#8b8a88; font-size:11px; }
  .ct-frame { position:relative; width:var(--cw); line-height:0; flex:none; } .ct-frame canvas { width:100%; }
  .ct-review { width:var(--cw); background:#1b1b1d; border:1px solid #3a3a3f; border-radius:8px; padding:10px; font:12px/1.4 system-ui; color:#e8e6e3; display:none; }
  .ct-review.show { display:block; }
  .ct-strip { position:relative; height:46px; background:#0d0d0f; border-radius:6px; margin:8px 0; touch-action:none; overflow:hidden; }
  .ct-strip .trace { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
  .ct-win { position:absolute; top:0; bottom:0; background:#d84b3c33; border:2px solid #d84b3c; border-radius:6px; cursor:grab; }
  .ct-win .h { position:absolute; top:0; bottom:0; width:22px; background:#d84b3c; cursor:ew-resize; }
  .ct-win .h.l { left:-2px; border-radius:5px 0 0 5px; } .ct-win .h.r { right:-2px; border-radius:0 5px 5px 0; }
  .ct-win .h::after { content:''; position:absolute; left:9px; top:14px; bottom:14px; width:2px; background:#fff; border-radius:1px; }
  .ct-play { position:absolute; top:0; bottom:0; width:2px; background:#fff; pointer-events:none; }
  .ct-row { display:flex; gap:6px; align-items:center; flex-wrap:wrap; }
  .ct-row .sp { flex:1; }
  .ct-chip { padding:3px 9px; border-radius:12px; background:#2b2b2f; border:1px solid #3a3a3f; cursor:pointer; color:#e8e6e3; font:inherit; }
  .ct-chip.on { background:#e8e6e3; color:#111; }
  .ct-set { display:grid; grid-template-columns: 1fr 120px 36px; gap:6px 10px; align-items:center; font-size:12px; }
  .ct-set input { width:100%; }
  .ct-set .v { text-align:right; color:#8b8a88; font-variant-numeric:tabular-nums; }
`; document.head.appendChild(css);

// ---------- settings (FPS style), kept per browser ----------
const DEF = { look: 1, lookSmooth: 0.3, move: 1, moveSmooth: 0.35, turn: 1, stick: 80, takeSmooth: 'Light', trackStrength: 0.5, trackZone: 0.25 };
const S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY + '-ct-settings') || '{}'));
const saveS = () => localStorage.setItem(KEY + '-ct-settings', JSON.stringify(S));
const SET_ROWS = [['look', 'Look sensitivity', 0.2, 3, 0.05, 'x'], ['lookSmooth', 'Look smoothing', 0, 1, 0.05, ''], ['move', 'Move speed', 0.1, 4, 0.05, 'x'],
  ['moveSmooth', 'Move smoothing', 0, 1, 0.05, ''], ['turn', 'Turn speed (right stick)', 0.2, 3, 0.05, 'x'], ['stick', 'Stick size', 50, 160, 5, 'px'],
  ['trackStrength', 'Tracking pull', 0, 1, 0.05, ''], ['trackZone', 'Tracking free zone', 0, 0.8, 0.05, '']];
const TRACK_ROWS = SET_ROWS.filter(r => r[0].startsWith('track'));
const fmt = (k, v) => k === 'stick' ? String(Math.round(v)) : (+v).toFixed(2);
const settingsHTML = (rows, full) => `<div class="ct-set">${rows.map(([k, l, a, b, st, u]) => `<span>${l}</span><input type="range" data-s="${k}" min="${a}" max="${b}" step="${st}" value="${S[k]}"><span class="v" data-v="${k}">${fmt(k, S[k])}${u}</span>`).join('')}
  ${full ? `<span>Take smoothing</span><select data-s="takeSmooth" class="ct-btn" style="padding:2px 4px"><option>Off</option><option>Light</option><option>Heavy</option></select><span></span>` : ''}</div>
  ${full ? `<div class="ct-row" style="margin-top:8px"><span class="sp"></span><button class="ct-btn" data-reset="1">Defaults</button></div>` : ''}`;
const wireSettings = (box, rows, full = true) => { box.innerHTML = settingsHTML(rows, full); if (!full) { box.oninput = e => { const k = e.target.dataset.s; if (!k) return; S[k] = +e.target.value; saveS();
      const row = rows.find(r => r[0] === k), v = box.querySelector(`[data-v="${k}"]`); if (v && row) v.textContent = fmt(k, S[k]) + row[5]; }; return; }
  box.querySelector('[data-s="takeSmooth"]').value = S.takeSmooth;
  box.oninput = box.onchange = e => { const k = e.target.dataset.s; if (!k) return; S[k] = k === 'takeSmooth' ? e.target.value : +e.target.value; saveS();
    const row = rows.find(r => r[0] === k), v = box.querySelector(`[data-v="${k}"]`); if (v && row) v.textContent = fmt(k, S[k]) + row[5]; };
  box.querySelector('[data-reset]').onclick = () => { Object.assign(S, DEF); saveS(); wireSettings(box, rows); }; };

// ---------- the rig: a hand-held camera position, an aim, a lens, with FPS-style smoothing ----------
const rig = { p: new THREE.Vector3(), q: new THREE.Quaternion(), raw: new THREE.Quaternion(), vel: new THREE.Vector3(), lens: 50, dist: 1, id: SH[0].id, top: false };
const live = window.__live = { id: null, p: new THREE.Vector3(), q: new THREE.Vector3(), lens: 50, get() { return { p: this.p.clone(), q: this.q.clone(), lens: this.lens }; } };
const startPose = id => { const s = SH.find(x => x.id === id), keep = live.id; live.id = null;
  let c = window.__thStart && window.__thStart(id);
  if (!c) { window.__thPos = 0; const k = window.__camAt(s, 0); c = { p: k.p.toArray(), q: k.q.toArray(), lens: k.lens }; }
  live.id = keep; return c; };
const aimFrom = (p, q) => { const m = new THREE.Matrix4(), d = q.clone().sub(p), top = Math.abs(d.x) + Math.abs(d.z) < 1e-3 * d.length();
  m.lookAt(p, q, top ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0)); return new THREE.Quaternion().setFromRotationMatrix(m); };
const setShot = (id, c) => { rig.id = id; c = c || startPose(id); rig.p.copy(V(c.p)); rig.vel.set(0, 0, 0); rig.dist = Math.max(0.05, V(c.p).distanceTo(V(c.q))); rig.lens = c.lens;
  rig.raw.copy(aimFrom(V(c.p), V(c.q))); rig.q.copy(rig.raw); const d = V(c.q).sub(V(c.p)); rig.top = Math.abs(d.y) > 0.97 * d.length(); };
const pose = () => { const f = new THREE.Vector3(0, 0, -1).applyQuaternion(rig.q); return { p: rig.p.toArray(), q: rig.p.clone().addScaledVector(f, rig.dist).toArray(), lens: rig.lens }; };
const showPose = c => { live.p.copy(V(c.p)); live.q.copy(V(c.q)); live.lens = c.lens; };
const ease = (dt, smooth, span) => smooth <= 0.001 ? 1 : 1 - Math.exp(-dt / (smooth * span));   // smoothing 0..1 -> time constant up to span s
// one physics step: wish = desired move in the camera's own frame (x right, y up, z forward, each -1..1)
const stepRig = (dt, wish, boost = 1) => {
  rig.q.slerp(rig.raw, ease(dt, S.lookSmooth, 0.35));
  const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(rig.q), right = new THREE.Vector3(1, 0, 0).applyQuaternion(rig.q);
  if (!rig.top) { fwd.y = 0; right.y = 0; } fwd.normalize(); right.normalize();
  const sp = rig.dist * 0.5 * S.move * boost, want = new THREE.Vector3().addScaledVector(right, wish.x * sp).addScaledVector(fwd, wish.z * sp); want.y += wish.y * sp * 0.7;
  rig.vel.lerp(want, ease(dt, S.moveSmooth, 0.6)); rig.p.addScaledVector(rig.vel, dt); rig.p.y = Math.max(0.01, rig.p.y); };
const scaleRot = (q, k) => { const w = Math.min(1, Math.abs(q.w)), ang = 2 * Math.acos(w), s = Math.sqrt(Math.max(1e-12, 1 - w * w)), sg = q.w < 0 ? -1 : 1;
  if (ang < 1e-6) return new THREE.Quaternion(); return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(sg * q.x / s, sg * q.y / s, sg * q.z / s), ang * k); };

// ---------- tracking (Tim, 2 Dec 2026): a soft aim assist, not a hard lock. Pick what to track (a character, a prop, or a point you
// tap on the frame); while it sits inside the free zone around the centre you aim freely; when it drifts out, the camera is pulled
// back toward it, as hard as the Tracking pull setting. The tracked point follows the object when it moves.
const track = { obj: null, local: null, name: '', on: false };
const visibleChain = o => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
const box3 = new THREE.Box3();
const centreOf = o => { box3.setFromObject(o); const c = box3.getCenter(new THREE.Vector3()), h = box3.max.y - box3.min.y; if (h > 1) c.y = box3.min.y + 0.82 * h; return c; };   // a person: about head height
const trackPoint = () => { const o = track.on && track.obj; if (!o || !visibleChain(o)) return null; return track.local ? o.localToWorld(track.local.clone()) : centreOf(o); };
const trackables = () => { const seen = new Map(); window.__scene.traverse(o => { if (o.name && !seen.has(o.name) && visibleChain(o)) seen.set(o.name, o); }); return [...seen.values()]; };
const setTrack = (obj, local, name) => { track.obj = obj; track.local = local; track.name = name || (obj && obj.name) || ''; track.on = !!obj; };
const pickAt = (x, y) => { let r = canvas.getBoundingClientRect();
  if (window.__rot) { const W = innerWidth; [x, y] = [y, W - x]; r = { left: r.top, top: W - r.right, width: r.height, height: r.width }; }
  const ndc = new THREE.Vector2((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, window.__cam);
  const hit = rc.intersectObjects(window.__scene.children, true).find(h => h.object.isMesh && visibleChain(h.object)); if (!hit) return false;
  let named = null; for (let o = hit.object; o; o = o.parent) if (o.name) { named = o; break; }
  const o = named || hit.object; setTrack(o, o.worldToLocal(hit.point.clone()), (named ? named.name + ' (point)' : 'picked point')); return true; };
// returns the small turn (to premultiply on the aim) that pulls the tracked point back toward the free zone
const assist = (dt, q, lens) => { const T = trackPoint(); if (!T || S.trackStrength <= 0) return null;
  const v = T.clone().sub(rig.p).applyQuaternion(q.clone().invert()); if (v.lengthSq() < 1e-6) return null;
  const hv = Math.atan(18 / lens), hh = Math.atan(18 * 9 / 16 / lens);   // half the frame, as angles (36 mm on the tall side, 9:16)
  const ey = Math.atan2(v.x, -v.z), ep = Math.atan2(v.y, Math.hypot(v.x, v.z) * Math.sign(-v.z || 1));
  const nx = ey / hh, ny = ep / hv, m = Math.hypot(nx, ny); if (m <= S.trackZone) return null;
  const k = (m - S.trackZone) / m, f = 1 - Math.exp(-dt * S.trackStrength * 8);
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(q), up = rig.top ? new THREE.Vector3(0, 1, 0).applyQuaternion(q) : new THREE.Vector3(0, 1, 0);
  return new THREE.Quaternion().setFromAxisAngle(up, -ey * k * f).multiply(new THREE.Quaternion().setFromAxisAngle(right, ep * k * f)); };

// ---------- takes: free length samples at 24 per second; pick a part; fit it to the shot's 97 keyframes ----------
const fitPart = (sm, a, len, N = CLIP) => { const out = []; for (let n = 0; n <= N; n++) { const x = Math.max(0, Math.min(sm.length - 1, a + (N ? n / N : 0) * len)), i = Math.floor(x), j = Math.min(sm.length - 1, i + 1), u = x - i;
    const A = sm[i], B = sm[j], m = (p, q) => p.map((v, k) => v + (q[k] - v) * u); out.push({ p: m(A.p, B.p), q: m(A.q, B.q), lens: A.lens + (B.lens - A.lens) * u }); } return out; };
const sampleAt = (sm, x) => fitPart(sm, x, 0, 0)[0];
const SMOOTH = { Off: 0, Light: 2, Heavy: 5 };
function smoothTake(frames, mode) {   // frames: 97 poses {p,q,lens}
  const w = SMOOTH[mode] ?? 2; if (!w) return frames.map(f => [R6(f.p), R6(f.q), +f.lens.toFixed(2)]);
  return frames.map((_, n) => { const acc = { p: [0, 0, 0], q: [0, 0, 0], lens: 0 }; let c = 0;
    for (let i = Math.max(0, n - w); i <= Math.min(frames.length - 1, n + w); i++) { const f = frames[i]; for (let j = 0; j < 3; j++) { acc.p[j] += f.p[j]; acc.q[j] += f.q[j]; } acc.lens += f.lens; c++; }
    return [R6(acc.p.map(x => x / c)), R6(acc.q.map(x => x / c)), +(acc.lens / c).toFixed(2)]; }); }
const fillGaps = sm => { const out = []; for (let i = 0; i < sm.length; i++) out[i] = sm[i] || out[i - 1] || sm.find(Boolean); return out; };

// ---------- the clock: the clip loops; a countdown, then recording until you stop ----------
const clock = { t0: performance.now(), rec: null };   // rec: { phase: 'count' | 'rec', at, sm: [] }
const startRec = () => { clock.rec = { phase: 'count', at: performance.now() + 3000, sm: [] }; };
const runClock = (now, c) => { const r = clock.rec;
  if (r && r.phase === 'count') { if (now < r.at) return { n: 0 }; r.phase = 'rec'; r.at = now; }
  if (r) { const k = Math.floor((now - r.at) / 1000 * 24); r.sm[k] = c; return { n: k % CLIP, k, done: k >= MAXK }; }
  return { n: Math.floor((now - clock.t0) / 1000 * 24) % CLIP }; };

// ---------- the overlay on the frame ----------
const canvas = document.getElementById('c'); const wrap = $('div'); wrap.className = 'ct-frame'; canvas.parentNode.insertBefore(wrap, canvas); wrap.appendChild(canvas);
const badge = $('div'); badge.className = 'ct-badge'; badge.style.display = 'none'; const count = $('div'); count.className = 'ct-count'; wrap.append(badge, count);
const ring = $('div', 'position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border:2px solid #6fdc8c;border-radius:50%;box-shadow:0 0 0 1px #0008;pointer-events:none;display:none');
const zoneEl = $('div', 'position:absolute;border:1px dashed #ffffff55;border-radius:50%;pointer-events:none;display:none;transform:translate(-50%,-50%);left:50%;top:50%');
wrap.append(zoneEl, ring);
const trackOverlay = () => { const T = trackPoint(); if (!T) { ring.style.display = zoneEl.style.display = 'none'; return; }
  zoneEl.style.display = ''; zoneEl.style.width = (S.trackZone * 100) + '%'; zoneEl.style.height = (S.trackZone * 100) + '%';
  const p = T.clone().project(window.__cam); if (p.z > 1) { ring.style.display = 'none'; return; }
  ring.style.display = ''; ring.style.left = ((p.x + 1) / 2 * 100) + '%'; ring.style.top = ((1 - p.y) / 2 * 100) + '%'; };
const overlay = (k, label) => { trackOverlay(); const r = clock.rec, recOn = r && r.phase === 'rec';
  if (r && r.phase === 'count') { count.style.display = 'flex'; count.textContent = Math.ceil((r.at - performance.now()) / 1000); } else count.style.display = 'none';
  badge.style.display = label || recOn ? '' : 'none'; badge.classList.toggle('rec', !!recOn); badge.textContent = recOn ? `REC  ${(k / 24).toFixed(1)} s` : label || ''; };

// ---------- review: pick the part of the take to keep ----------
function makeReview(box, opts) {
  box.classList.add('ct-review');
  box.innerHTML = `<div class="ct-row"><b class="ttl"></b><span class="sp"></span><span class="takes ct-row"></span></div>
    <div class="ct-strip"><canvas class="trace"></canvas><div class="ct-win"><div class="h l"></div><div class="h r"></div></div><div class="ct-play"></div></div>
    <div class="ct-row"><span class="info" style="color:#8b8a88"></span><span class="sp"></span><button class="ct-chip fit">${(CLIP / 24).toFixed(0)} s</button><button class="ct-chip all">All</button></div>
    <div class="ct-row" style="margin-top:8px"><button class="ct-btn pv">Preview</button><span class="sp"></span><button class="ct-btn dis">Discard</button><button class="ct-btn re">Retake</button><button class="ct-btn on send">Send to shot</button></div>`;
  const q = s => box.querySelector(s), strip = q('.ct-strip'), win = q('.ct-win'), head = q('.ct-play'), trace = q('.trace');
  const st = { takes: [], cur: -1, a: 0, len: CLIP, pv: false, pv0: 0, scrub: null, open: false };
  const T = () => st.takes[st.cur], K = () => T().sm.length - 1;
  const clampWin = () => { const k = K(); st.len = Math.max(Math.min(12, k), Math.min(k, st.len)); st.a = Math.max(0, Math.min(k - st.len, st.a)); };
  const draw = () => { if (!T()) return; const k = K(), W = strip.clientWidth; clampWin();
    win.style.left = (st.a / k * 100) + '%'; win.style.width = (st.len / k * 100) + '%';
    q('.ttl').textContent = `Take ${st.cur + 1} · shot ${T().id} · ${(k / 24).toFixed(1)} s`;
    q('.info').textContent = `From ${(st.a / 24).toFixed(1)} s · ${(st.len / 24).toFixed(1)} s kept · plays at ${Math.round(CLIP / st.len * 100)}% speed in the ${(CLIP / 24).toFixed(0)} s clip`;
    q('.takes').innerHTML = st.takes.length > 1 ? st.takes.map((t, i) => `<button class="ct-chip${i === st.cur ? ' on' : ''}" data-t="${i}">${i + 1}</button>`).join('') : '';
    const c = trace, dpr = devicePixelRatio || 1; c.width = Math.max(1, W * dpr); c.height = strip.clientHeight * dpr; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    const sm = T().sm, ch = [0, 1, 2].map(j => sm.map(s => s.p[j])), aim = sm.map(s => Math.atan2(s.q[0] - s.p[0], s.q[2] - s.p[2]));
    [[ch[0], '#6fa8dc'], [ch[1], '#93c47d'], [ch[2], '#e6b85c'], [aim, '#c27ba0']].forEach(([v, col]) => { const lo = Math.min(...v), hi = Math.max(...v), r = hi - lo || 1;
      g.strokeStyle = col; g.lineWidth = 1.5 * dpr; g.beginPath(); v.forEach((x, i) => { const X = i / k * c.width, Y = (0.15 + 0.7 * (1 - (x - lo) / r)) * c.height; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); }); };
  q('.takes').addEventListener('click', e => { const i = e.target.dataset.t; if (i == null) return; st.cur = +i; st.a = 0; st.len = Math.min(CLIP, K()); draw(); });
  q('.fit').onclick = () => { st.len = CLIP; draw(); }; q('.all').onclick = () => { st.a = 0; st.len = K(); draw(); };
  const setPv = on => { st.pv = on; st.pv0 = performance.now(); q('.pv').textContent = on ? 'Stop' : 'Preview'; q('.pv').classList.toggle('on', on); };
  q('.pv').onclick = () => setPv(!st.pv);
  q('.dis').onclick = () => { st.takes.splice(st.cur, 1); if (!st.takes.length) return close(); st.cur = Math.min(st.cur, st.takes.length - 1); st.a = 0; st.len = Math.min(CLIP, K()); draw(); };
  q('.re').onclick = () => { close(); opts.retake(); };
  q('.send').onclick = () => opts.send(T().id, smoothTake(fitPart(T().sm, st.a, st.len), S.takeSmooth));
  // dragging: the window body moves it, the ends change its length; the frame shows the moment under your finger
  let drag = null;
  strip.addEventListener('pointerdown', e => { if (!T()) return; const r = strip.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * K();
    const what = e.target.classList.contains('l') ? 'l' : e.target.classList.contains('r') ? 'r' : e.target === win ? 'm' : 'jump';
    if (what === 'jump') { st.a = x - st.len / 2; draw(); }
    drag = { what: what === 'jump' ? 'm' : what, x0: x, a0: st.a, len0: st.len }; strip.setPointerCapture(e.pointerId); e.preventDefault(); });
  strip.addEventListener('pointermove', e => { if (!drag) return; const r = strip.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * K(), d = x - drag.x0;
    if (drag.what === 'm') { st.a = drag.a0 + d; }
    if (drag.what === 'l') { const end = drag.a0 + drag.len0; st.a = Math.max(0, Math.min(end - 12, drag.a0 + d)); st.len = end - st.a; }
    if (drag.what === 'r') { st.len = Math.max(12, drag.len0 + d); }
    draw(); st.scrub = drag.what === 'r' ? { x: st.a + st.len, n: CLIP - 1 } : { x: st.a, n: 0 }; });
  const up = () => { drag = null; st.scrub = null; }; strip.addEventListener('pointerup', up); strip.addEventListener('pointercancel', up);
  const close = () => { st.open = false; setPv(false); box.classList.remove('show'); opts.closed && opts.closed(); };
  return {
    get open() { return st.open; },
    add(sm, id) { st.takes = st.takes.filter(t => t.id === id); st.takes.push({ sm: fillGaps(sm), id }); if (st.takes.length > 6) st.takes.shift();
      st.cur = st.takes.length - 1; st.a = 0; st.len = Math.min(CLIP, K()); st.open = true; box.classList.add('show'); setPv(true); requestAnimationFrame(draw); },
    close, redraw: draw,
    view(now) { if (!T()) return null; let x, n;   // the camera sample and clip frame to show
      if (st.scrub) { x = st.scrub.x; n = st.scrub.n; head.style.display = 'none'; }
      else if (st.pv) { const u = ((now - st.pv0) / 1000 * 24 / CLIP) % 1; x = st.a + u * st.len; n = Math.floor(u * CLIP); head.style.display = ''; head.style.left = (x / K() * 100) + '%'; }
      else { x = st.a; n = 0; head.style.display = 'none'; }
      return { c: sampleAt(T().sm, x), n: Math.min(CLIP - 1, n) }; },
  };
}

if (PHONE) phoneMode(); else desktopMode();

// =====================================================================================================================
function desktopMode() {
  const controls = document.getElementById('controls'); if (!controls) return;
  const flyB = $('button'); flyB.className = 'ct-btn'; flyB.textContent = 'Fly cam'; flyB.title = 'Move the camera by hand and record a take into this shot (needs ?edit)';
  const phB = $('button'); phB.className = 'ct-btn'; phB.textContent = 'Phone cam'; phB.title = 'Use your phone as the camera (gyro and thumb sticks)';
  controls.insertBefore(phB, document.getElementById('tc')); controls.insertBefore(flyB, phB);
  const bar = $('div'); bar.className = 'ct-bar'; controls.after(bar);
  bar.innerHTML = `<span id="ctHelp"></span><select class="ct-btn" id="ctTrack" title="Soft tracking: keeps what you pick in or near the centre"></select><button class="ct-btn" id="ctSet">Settings</button>
    <button class="ct-btn" id="ctRec">Record (R)</button><button class="ct-btn" id="ctUndo" style="display:none">Undo take</button>`;
  const setBox = $('div', 'display:none;width:100%;background:#1b1b1d;border:1px solid #3a3a3f;border-radius:8px;padding:10px;color:#e8e6e3'); bar.after(setBox);
  wireSettings(setBox, SET_ROWS.filter(r => !['turn', 'stick'].includes(r[0])));
  const trSel = bar.querySelector('#ctTrack'); let picking = false;
  const fillTrack = () => { const list = trackables().map(o => o.name); trSel.innerHTML = `<option value="">Tracking: off</option>${list.map(n => `<option value="${n}"${track.on && track.name === n ? ' selected' : ''}>Tracking: ${n}</option>`).join('')}` +
      `${track.on && !list.includes(track.name) ? `<option selected value="${track.name}">Tracking: ${track.name}</option>` : ''}<option value="__pick">Tracking: pick on the frame...</option>`; };
  trSel.onfocus = trSel.onmousedown = fillTrack;
  // the menu used to stay an empty box until it was clicked (Tim, 5 Dec 2026: "where the tracking feature"): fill it as soon as the
  // scene is there, and again each time fly cam opens
  (window.__ready || Promise.resolve()).then(() => { try { fillTrack(); } catch (e) {} });
  // the controller's Triangle steps through the list: off, then each named thing in the shot
  const cycleTrack = () => { fillTrack(); const vals = [...trSel.options].map(o => o.value).filter(v => v !== '__pick'); const i = vals.indexOf(trSel.value);
    trSel.value = vals[(i + 1) % vals.length]; trSel.onchange(); fillTrack(); say(trSel.value ? `Tracking <b>${trSel.value}</b>.` : 'Tracking off.'); };
  trSel.onchange = () => { const v = trSel.value; if (v === '__pick') { picking = true; say('<b>Click what to track</b> on the frame.'); return; }
    if (!v) { setTrack(null); return; } if (track.on && track.name === v) return; setTrack(trackables().find(o => o.name === v), null, v); };
  const revBox = $('div'); setBox.after(revBox);
  // Keep the fly cam's buttons on screen (Tim, 5 Dec 2026: "i cant see the button"): whatever opens under the frame (this bar, the
  // settings, the take review) takes its height off the frame, so nothing is pushed below the window.
  { const stage = document.getElementById('stage'); stage.style.overflowY = 'auto'; let lastH = -1;
    const holder = [...stage.children].find(e => e === canvas || e.contains(canvas));
    const fit = () => { const rest = [...stage.children].filter(e => e !== holder && e.offsetHeight);
      const used = rest.reduce((a, e) => a + e.offsetHeight, 0) + rest.length * 10 + 48;   // everything but the frame, its gaps and the padding
      if (Math.abs(used - lastH) < 3) return; lastH = used;
      stage.style.setProperty('--cw', `max(150px, min(100%, calc((100vh - ${used}px) * 0.5625)))`); };
    const ro = new ResizeObserver(fit); [...stage.children].forEach(e => { if (e !== holder) ro.observe(e); }); addEventListener('resize', () => { lastH = -1; fit(); }); fit(); }
  const help = bar.querySelector('#ctHelp'), recB = bar.querySelector('#ctRec'), undoB = bar.querySelector('#ctUndo');
  bar.querySelector('#ctSet').onclick = () => { setBox.style.display = setBox.style.display === 'none' ? 'block' : 'none'; };
  const needEdit = () => { if (EDIT) return false; if (confirm('Recording a take writes keyframes in the camera editor. Open the editor (?edit) now?')) location.search = '?edit'; return true; };
  const activeId = () => (window.__th ? window.__th.active : window.__shotAt(0).id);
  let mode = null, lastSaved = null;   // mode: 'fly' | 'phone'
  const say = t => { help.innerHTML = t; };
  const FLY_HELP = '<b>Fly cam</b> · W A S D move · arrows pan / tilt (or drag) · Q / E down, up · scroll: lens · Shift fast, Alt slow · R start / stop · Esc leave<br><b>Controller</b> · left stick move · right stick pan / tilt · L2 / R2 down, up · L1 / R1 lens · ✕ start / stop · △ tracking · ○ leave';
  const enter = m => { window.__stopPlay(); mode = m; bar.classList.add('show'); flyB.classList.toggle('on', m === 'fly'); phB.classList.toggle('on', m === 'phone');
    if (m === 'fly') { setShot(activeId()); live.id = rig.id; clock.t0 = performance.now(); say(FLY_HELP); try { fillTrack(); } catch (e) {} }
    recB.style.display = m === 'fly' ? '' : 'none'; };
  const leave = () => { mode = null; live.id = null; clock.rec = null; recB.textContent = 'Record (R)'; if (review.open) review.close(); bar.classList.toggle('show', !!lastSaved);
    flyB.classList.remove('on'); phB.classList.remove('on'); overlay(0, ''); if (window.__th) window.__thSync(SH.find(s => s.id === (lastSaved || activeId())).f[0]); };
  const saveTake = (id, frames) => { try { window.__thTake(id, frames); lastSaved = id; undoB.style.display = ''; bar.classList.add('show');
      say(`<b>Take saved to shot ${id}.</b> It is now that shot's camera keyframes (refine them in the timeline). Undo take brings the old move back.`); return true; }
    catch (e) { console.error(e); say('Could not write the take: ' + e.message); return false; } };
  const review = makeReview(revBox, { send: (id, fr) => { review.close(); const ok = saveTake(id, fr); if (mode === 'fly') { const msg = help.innerHTML; leave(); say(msg); } },
    retake: () => { if (mode === 'fly') { setShot(rig.id); startRec(); recB.textContent = 'Stop (R)'; } } });
  flyB.onclick = () => { if (needEdit()) return; mode === 'fly' ? leave() : enter('fly'); };
  const toggleRec = () => { if (mode !== 'fly') return; const r = clock.rec;
    if (!r) { if (review.open) review.close(); startRec(); recB.textContent = 'Stop (R)'; return; }
    clock.rec = null; recB.textContent = 'Record (R)'; if (r.phase === 'rec' && r.sm.length > 12) { review.add(r.sm, rig.id); say('Pick the part to keep: drag the red window, drag its ends to change the length, then Send to shot.'); } };
  recB.onclick = toggleRec;
  undoB.onclick = () => { if (lastSaved && window.__thUndoTake(lastSaved)) { say(`Take on shot ${lastSaved} undone: the old move is back.`); undoB.style.display = 'none'; lastSaved = null; } };

  // fly controls: keys and mouse (only while flying)
  const keys = new Set(); let drag = null;
  addEventListener('keydown', e => { if (mode !== 'fly') return; const t = e.composedPath()[0]; if (t && /INPUT|SELECT|TEXTAREA/.test(t.tagName)) return;
    const k = e.key.toLowerCase(); if ('wasdqe'.includes(k) && k.length === 1) { keys.add(k); e.preventDefault(); e.stopPropagation(); }
    if (e.key.startsWith('Arrow')) { keys.add(e.key); e.preventDefault(); e.stopPropagation(); }   // pan and tilt; never the board's frame step
    if (e.key === 'Shift' || e.key === 'Alt') keys.add(e.key); if (k === 'r' && !e.repeat) { toggleRec(); e.preventDefault(); e.stopPropagation(); }
    if (e.key === 'Escape') { if (clock.rec) { clock.rec = null; recB.textContent = 'Record (R)'; } else if (review.open) review.close(); else leave(); } }, true);
  addEventListener('keyup', e => { keys.delete(e.key.toLowerCase()); keys.delete(e.key); }, true);
  addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointerdown', e => { if (picking) { picking = false; if (pickAt(e.clientX, e.clientY)) { fillTrack(); say(`Tracking <b>${track.name}</b>. Pull and free zone are in Settings.`); } else say('Nothing there to track.'); e.preventDefault(); return; }
    if (mode !== 'fly' || review.open) return; drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); e.preventDefault(); });
  canvas.addEventListener('pointermove', e => { if (mode !== 'fly' || !drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY };
    const k = 0.0035 * S.look * Math.min(1, 40 / rig.lens) * (keys.has('Alt') ? 0.3 : 1);   // longer lens, finer aim
    const yaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -dx * k), pitch = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -dy * k);
    rig.raw.premultiply(yaw).multiply(pitch); const f = new THREE.Vector3(0, 0, -1).applyQuaternion(rig.raw);
    if (Math.abs(f.y) > 0.999) rig.raw.multiply(pitch.invert()); });   // never past straight up or down
  canvas.addEventListener('pointerup', () => { drag = null; });
  canvas.addEventListener('wheel', e => { if (mode !== 'fly' || review.open) return; e.preventDefault(); rig.lens = Math.max(10, Math.min(300, rig.lens * Math.exp(-e.deltaY * 0.0015))); }, { passive: false });

  // Game controller (Tim, 5 Dec 2026: "support ps5 controller"), standard layout: left stick moves, right stick pans and tilts,
  // L2 / R2 go down and up, L1 / R1 widen and tighten the lens, Cross starts and stops a take, Triangle steps through the tracking list, Circle leaves. Sticks are analogue:
  // a small push is a slow move. The browser only sees a controller after one of its buttons is pressed.
  const padWas = {}; let padSeen = false;
  const pad = dt => { const z = { x: 0, y: 0, z: 0, pan: 0, tilt: 0 };
    const g = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(p => p && p.connected && p.axes.length >= 4); if (!g) return z;
    if (!padSeen) { padSeen = true; say(FLY_HELP + ' · <b>Controller connected</b>'); }
    const dz = v => Math.abs(v) < 0.12 ? 0 : (v - Math.sign(v) * 0.12) / 0.88, b = i => (g.buttons[i] ? g.buttons[i].value : 0);
    const hit = i => { const on = b(i) > 0.5, was = padWas[i]; padWas[i] = on; return on && !was; };
    z.x = dz(g.axes[0]); z.z = -dz(g.axes[1]); z.y = b(7) - b(6); z.pan = -dz(g.axes[2]); z.tilt = -dz(g.axes[3]);
    const zoom = b(5) - b(4); if (zoom) rig.lens = Math.max(10, Math.min(300, rig.lens * Math.exp(zoom * dt * 0.9)));
    if (hit(0)) toggleRec(); if (hit(1) && !clock.rec && !review.open) setTimeout(leave, 0); if (hit(3)) cycleTrack();
    return z; };
  addEventListener('gamepadconnected', () => { if (mode === 'fly') say(FLY_HELP + ' · <b>Controller connected</b>'); });
  let last = performance.now();
  const tick = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (mode === 'fly') {
      if (review.open) { const v = review.view(now); if (v) { showPose(v.c); live.id = rig.id; window.__clipFrame(rig.id, v.n, false); overlay(0, 'REVIEW · shot ' + rig.id); } }
      else {
        const gp = pad(dt);   // a game controller (PS5 DualSense and the like), when one is connected
        const wish = { x: (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0) + gp.x, y: (keys.has('e') ? 1 : 0) - (keys.has('q') ? 1 : 0) + gp.y, z: (keys.has('w') ? 1 : 0) - (keys.has('s') ? 1 : 0) + gp.z };
        const d = assist(dt, rig.raw, rig.lens); if (d) rig.raw.premultiply(d);
        const pan = (keys.has('ArrowLeft') ? 1 : 0) - (keys.has('ArrowRight') ? 1 : 0) + gp.pan, tilt = (keys.has('ArrowUp') ? 1 : 0) - (keys.has('ArrowDown') ? 1 : 0) + gp.tilt;
        if (pan || tilt) { const k = 1.1 * dt * S.look * Math.min(1, 40 / rig.lens) * (keys.has('Alt') ? 0.3 : 1);   // radians a second; longer lens, finer aim
          const yaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), pan * k), pitch = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), tilt * k);
          rig.raw.premultiply(yaw).multiply(pitch); const f = new THREE.Vector3(0, 0, -1).applyQuaternion(rig.raw);
          if (Math.abs(f.y) > 0.999) rig.raw.multiply(pitch.invert()); }   // never past straight up or down
        stepRig(dt, wish, keys.has('Shift') ? 3 : keys.has('Alt') ? 0.25 : 1);
        const c = pose(); showPose(c); live.id = rig.id; const t = runClock(now, c);
        if (t.done) toggleRec();
        window.__clipFrame(rig.id, t.n, false); overlay(t.k || 0, `FLY · shot ${rig.id} · ${Math.round(rig.lens)} mm`); } }
    requestAnimationFrame(tick); };
  requestAnimationFrame(tick);

  // ---------- phone link ----------
  const modal = $('div'); modal.className = 'ct-modal'; modal.innerHTML = `<div class="ct-card"><b style="font-size:15px">Phone cam</b>
    <div>On the phone, open the board and tap <b>Connect to computer</b>, then scan this code (or type the short code below). The phone remembers this computer after that.</div><div id="ctQR"></div>
    <div class="ct-url" id="ctUrl"></div><div id="ctState" style="margin-top:8px;color:#8b8a88">Starting the link...</div>
    <div style="display:flex;gap:8px;margin-top:12px"><button class="ct-btn" id="ctClose" style="margin-left:auto">Close</button></div></div>`;
  document.body.appendChild(modal);
  const mState = modal.querySelector('#ctState'); modal.querySelector('#ctClose').onclick = () => { modal.style.display = 'none'; };
  let peer = null, conn = null, seen = 0;
  // The phone opens the one shared online engine and gets this project's shots.js and scene.js from this computer over the link
  // (link.html), so a project never needs its own online copy. PROJECT.phoneUrl (a project's own online copy) still wins when set.
  const SHARED = (P.engineUrl || 'https://timmyha2612-droid.github.io/ai-studio-board/engine/').replace(/\/?$/, '/');
  const phoneUrl = code => location.protocol === 'https:' ? location.href.split(/[?#]/)[0] + '?phone=' + code + (window.__PROJ ? '&k=' + encodeURIComponent(KEY) : '')
    : P.phoneUrl ? P.phoneUrl + '?phone=' + code : SHARED + 'link.html?k=' + encodeURIComponent(KEY) + '&phone=' + code;
  const projectFiles = async () => { if (window.__PROJ) return window.__PROJ; const get = f => fetch(f + '?' + Date.now(), { cache: 'no-store' }).then(r => r.text());
    const [shots, scene] = await Promise.all([get('shots.js'), get('scene.js')]); return { shots, scene }; };
  phB.onclick = async () => { if (needEdit()) return; modal.style.display = 'flex'; if (peer) return; await load('vendor/camtake/peerjs.min.js'); await load('vendor/camtake/qrcode.js'); link(); };
  const link = () => {
    let code = localStorage.getItem(KEY + '-phonecode'); if (!code) { code = Math.random().toString(36).slice(2, 8); localStorage.setItem(KEY + '-phonecode', code); }
    peer = new window.peerjs.Peer('ais-' + KEY + '-' + code);
    peer.on('open', () => { const url = phoneUrl(code); const qr = window.qrcode(0, 'M'); qr.addData(url); qr.make();
      const box = modal.querySelector('#ctQR'); box.innerHTML = qr.createImgTag(6, 8); box.querySelector('img').style.cssText = 'display:block;margin:10px auto;border-radius:6px;width:220px;height:220px';
      modal.querySelector('#ctUrl').innerHTML = `On the phone: <b>Connect to computer</b>, then scan this, or type the code <b style="font:700 22px ui-monospace,monospace;letter-spacing:3px;color:#fff">${code}</b><br>${url}`;
      mState.textContent = 'Waiting for the phone...'; });
    peer.on('error', e => { console.warn('phone link', e.type, e); if (e.type === 'unavailable-id') { localStorage.removeItem(KEY + '-phonecode'); peer.destroy(); peer = null; mState.textContent = 'Code in use, making a new one...'; setTimeout(link, 300); }
      else mState.textContent = 'Link problem: ' + e.type + ' (check the internet connection, then reload)'; });
    peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
    peer.on('connection', c => {
      if (c.metadata && c.metadata.boot) { c.on('data', async m => { if (m && m.t === 'project') { try { const f = await projectFiles(); c.send({ t: 'project', shots: f.shots, scene: f.scene }); mState.textContent = 'Sent this board to the phone...'; } catch (e) { c.send({ t: 'project', error: 1 }); } } }); return; }   // the phone asking for the project, before it opens the board
      conn = c; c.on('open', () => { localStorage.setItem(KEY + '-phone-paired', '1'); mState.textContent = 'Phone connected.'; enter('phone');
        say('<b>Phone cam connected.</b> Move with the phone, record, then pick the part to keep on the phone and send it here.'); setTimeout(() => { modal.style.display = 'none'; }, 900); });
      c.on('data', onPhone); c.on('close', () => { if (conn === c) { conn = null; if (mode === 'phone') leave(); mState.textContent = 'Phone left. Scan again to reconnect.'; say('Phone disconnected.'); } }); });
  };
  // after a reload (a new shot length reloads the page), the link comes back by itself when the phone was linked in this session
  // once a phone has been linked, the editor listens for it on every load, so the phone links by itself (no QR again)
  if (EDIT && localStorage.getItem(KEY + '-phone-paired')) (async () => { await load('vendor/camtake/peerjs.min.js'); await load('vendor/camtake/qrcode.js'); if (!peer) link(); })();
  const send = m => { if (conn && conn.open) conn.send(m); };
  function onPhone(m) {
    if (!m || !m.t) return;
    if (m.t === 'shot') { if (mode !== 'phone') enter('phone'); live.id = null; if (window.__th) window.__thSync(SH.find(s => s.id === m.id).f[0]); send({ t: 'start', id: m.id, c: startPose(m.id), durs: JSON.parse(localStorage.getItem(KEY + '-durations') || '{}') }); }
    if (m.t === 'pose') { if (mode !== 'phone') enter('phone'); seen = performance.now(); showPose(m.c); live.id = m.id; window.__clipFrame(m.id, Math.max(0, Math.min(CLIP - 1, m.n)), false);
      badge.style.display = ''; badge.classList.toggle('rec', !!m.rec); badge.textContent = m.rec ? `REC  ${((m.k || 0) / 24).toFixed(1)} s` : m.review ? `PHONE · picking the part to keep · shot ${m.id}` : `PHONE · shot ${m.id} · ${Math.round(m.c.lens)} mm`; }
    if (m.t === 'take') { live.id = null; const ok = saveTake(m.id, m.frames); send({ t: 'saved', id: m.id, ok }); if (window.__th) window.__thSync(SH.find(s => s.id === m.id).f[0]); }
    if (m.t === 'act') { const ok = !!window.__actReceive; (ok ? window.__actReceive(m.id, m.name, m.ext, m.buf, m.off) : Promise.reject())
        .then(where => { send({ t: 'actsaved', ok: true, id: m.id, where }); say(`<b>Acting take for shot ${m.id} received from the phone</b>: ${where}.`); })
        .catch(() => send({ t: 'actsaved', ok: false, id: m.id })); }
    if (m.t === 'undo') { const ok = !!(lastSaved && window.__thUndoTake(lastSaved)); if (ok) { say(`Take on shot ${lastSaved} undone.`); undoB.style.display = 'none'; lastSaved = null; } send({ t: 'undone', ok }); }
  }
  setInterval(() => { if (mode === 'phone' && live.id && performance.now() - seen > 1500) { live.id = null; overlay(0, ''); if (window.__th) window.__thSync(SH.find(s => s.id === (lastSaved || activeId())).f[0]); } }, 500);
}

// =====================================================================================================================
function phoneMode() {
  document.body.classList.remove('editing'); document.body.classList.add('phone');
  const st = $('style'); st.textContent = `
    body.phone { display:block !important; height:100dvh; overflow:hidden; touch-action:manipulation; -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; }
    body.phone #side, body.phone .split, body.phone #keys, body.phone #controls, body.phone #bar, body.phone .ct-bar { display:none !important; }
    body.phone #stage { position:fixed; inset:0; padding:0; display:flex; align-items:center; justify-content:center; --cw:min(100vw, calc(100dvh * 0.5625)); }
    body.phone canvas { border-radius:0; }
    .ph { position:fixed; z-index:10; color:#fff; font:13px system-ui; }
    .ph button, .ph select { font:600 15px system-ui; color:#fff; background:#000a; border:1px solid #fff4; border-radius:12px; padding:0 14px; min-height:44px; min-width:44px; }
    .ph-zone { position:fixed; top:0; bottom:0; z-index:5; touch-action:none; }
    .ph-zone .hint { position:absolute; bottom:150px; left:0; right:0; text-align:center; font:12px system-ui; color:#fff8; pointer-events:none; }
    .ph-zone + .ph-zone { border-left:1px dashed #ffffff22; }
    .ph-base { position:fixed; z-index:6; border-radius:50%; border:2px solid #fff6; background:#0004; pointer-events:none; display:none; }
    .ph-knob { position:fixed; z-index:7; width:56px; height:56px; margin:-28px 0 0 -28px; border-radius:50%; background:#fffd; pointer-events:none; display:none; }
    .ph-rec { width:74px; height:74px; border-radius:50% !important; background:#d84b3c !important; border:4px solid #fff !important; padding:0 !important; }
    .ph-rec.on { border-radius:16px !important; }
    #phStart .hm-in { width:min(100%, 420px); display:flex; flex-direction:column; gap:14px; text-align:left; }
    #phStart .hm-t { font:700 28px system-ui; } #phStart .hm-s { color:#8b8a88; margin-top:-10px; }
    #phStart .hm-b { display:grid; grid-template-columns:44px 1fr; grid-template-rows:auto auto; column-gap:12px; align-items:center; text-align:left; padding:18px 16px; border-radius:16px; border:0; background:#1c1c1f; color:#fff; font:15px system-ui; }
    #phStart .hm-b span { grid-row:span 2; font-size:30px; text-align:center; } #phStart .hm-b b { font-size:18px; } #phStart .hm-b small { color:#a9a7a4; font-size:13px; margin-top:2px; }
    #phStart .hm-b.go { background:#ff3b30; } #phStart .hm-b.go small { color:#ffe1de; }
    #phStart .hm-link { font-size:13px; color:#a9a7a4; background:#141416; border-radius:12px; padding:12px 14px; line-height:1.45; } #phStart .hm-link b { color:#34c759; }
    #phStart .hm-tip { font-size:12px; color:#8b8a88; text-align:center; }
    #phStart .hm-link { display:flex; flex-direction:column; gap:12px; } #phStart .hm-lr { display:flex; gap:12px; align-items:center; } #phStart .hm-lr span { flex:1; }
    #phStart .hm-b2 { height:52px; border-radius:14px; border:1px solid #3a3a3f; background:#232326; color:#fff; font:600 16px system-ui; }
    #phStart .hm-sm { flex:none; height:40px; padding:0 14px; border-radius:12px; border:0; background:#2a2a2d; color:#fff; font:600 14px system-ui; }
    #phPairSheet { position:fixed; inset:0; z-index:40; background:#000; display:none; align-items:center; justify-content:center; padding:max(24px, env(safe-area-inset-top)) 20px max(20px, env(safe-area-inset-bottom)); color:#fff; font:15px system-ui; }
    #phPairSheet .pp-in { width:min(100%, 420px); display:flex; flex-direction:column; gap:14px; }
    #phPairSheet .pp-dim { color:#a9a7a4; font-size:14px; line-height:1.45; }
    #phPairSheet .pp-cam { position:relative; width:100%; aspect-ratio:1; border-radius:18px; overflow:hidden; background:#111; }
    #phPairSheet video { width:100%; height:100%; object-fit:cover; } #phPairSheet .pp-aim { position:absolute; inset:18%; border:3px solid #fff; border-radius:18px; box-shadow:0 0 0 999px #0006; }
    #phPairSheet .pp-row { display:flex; gap:8px; } #phPairSheet input { flex:1; min-width:0; height:52px; border-radius:14px; border:1px solid #3a3a3f; background:#1c1c1f; color:#fff; font:600 18px ui-monospace, monospace; padding:0 14px; letter-spacing:2px; }
    #phPairSheet #ppGo { height:52px; padding:0 18px; border-radius:14px; border:0; background:#34c759; color:#000; font:700 16px system-ui; }
    #phPairSheet .pp-cancel { height:48px; border-radius:14px; border:0; background:#1c1c1f; color:#fff; font:600 16px system-ui; }
    #phStart { position:fixed; inset:0; z-index:30; background:#000; padding:max(30px, env(safe-area-inset-top)) 20px max(20px, env(safe-area-inset-bottom)) !important; color:#fff; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; text-align:center; padding:30px; font:15px system-ui; }
    /* landscape (Tim, 3 Dec 2026: "vertical with 2 joystick is kinda hard to control"): the 9:16 frame sits in the middle, the
       sticks fill both sides, the lens and Record go to the right-hand band so nothing covers the picture */
    /* .land: the phone is sideways, or Sideways is on while the screen stays upright (Rotation Lock, iPhone, the Home Screen app):
       then html.rot turns the whole page 90 degrees itself, so it works without the phone rotating the screen (Tim, 3 Dec 2026) */
    body.phone { --LW:100vw; --LH:100dvh; }
    html.rot body.phone { position:fixed; top:0; left:100vw; width:100dvh; height:100vw; transform:rotate(90deg); transform-origin:0 0; overflow:hidden; --LW:100dvh; --LH:100vw; }
    html.rot body.phone #stage { --cw:min(100dvh, calc(100vw * 0.5625)); }
    body.phone.land .ph-bot { left:auto !important; right:0; top:58px; bottom:auto !important; width:calc((var(--LW) - var(--cwL, 56vh)) / 2 - 8px); background:none !important; padding:8px 12px !important; }
    body.phone.land .ph-bot .ph-rec { width:62px; height:62px; }
    body.phone.land .ph-zone .hint { bottom:16px; }
    body.phone.land .ph-top { right:auto !important; width:calc((var(--LW) - var(--cwL, 56vh)) / 2 - 8px); flex-wrap:wrap; background:none !important; padding-top:10px !important; }
    body.phone.land .ph-sheet { left:auto; width:min(420px, 60vw); max-height:var(--LH); overflow:auto; }
    body.phone:not(.land) .ph-top { flex-wrap:wrap; row-gap:6px; }
    .ph-top button { flex:none; }
    .ph-sheet { position:fixed; left:0; right:0; bottom:0; z-index:20; padding:12px; padding-bottom:max(12px,env(safe-area-inset-bottom)); pointer-events:none; } .ph-sheet > * { pointer-events:auto; }
    .ph-sheet .ct-review, .ph-sheet .ph-set { width:auto; background:#1b1b1df2; font-size:13px; }
    .ph-sheet .ct-btn, .ph-sheet .ct-chip { padding:8px 12px; font-size:14px; }
    .ph-sheet .ct-strip { height:56px; }
    .ph-set { border:1px solid #3a3a3f; border-radius:8px; padding:12px; color:#e8e6e3; display:none; margin-bottom:8px; }
    .ph-set .ct-set { grid-template-columns: 1fr 140px 44px; gap:12px 10px; font-size:13px; }
  `; document.head.appendChild(st);
  const top = $('div'); top.className = 'ph ph-top'; top.style.cssText = 'left:0;right:0;top:0;padding:10px;padding-top:max(10px,env(safe-area-inset-top));display:flex;gap:8px;align-items:center;background:linear-gradient(#000a,#0000)';
  top.innerHTML = `<button id="phHome" aria-label="Home">⌂</button><button id="phPrev">&lsaquo;</button><b id="phShot" style="font-size:16px">#1</b><button id="phNext">&rsaquo;</button>
    <span id="phLink" style="margin-left:auto;font-size:12px;opacity:.8">linking...</span><button id="phTrack" aria-label="Tracking">◎</button><button id="phOri" aria-label="Landscape or portrait" title="Hold the phone sideways or upright">⟳</button><button id="phGear" aria-label="Settings">⚙</button><button id="phReset" title="Back to the shot's start camera">Reset</button>`;
  const bot = $('div'); bot.className = 'ph ph-bot'; bot.style.cssText = 'left:0;right:0;bottom:0;padding:10px 14px;padding-bottom:max(14px,env(safe-area-inset-bottom));background:linear-gradient(#0000,#000b);pointer-events:none';
  bot.innerHTML = `<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;pointer-events:auto"><span>Lens</span><input id="phLens" type="range" min="0" max="1" step="0.001" style="flex:1">
      <b id="phMm" style="width:52px;text-align:right">50 mm</b></div>
    <div style="display:flex;align-items:center;justify-content:center;gap:16px"><button id="phAim" style="pointer-events:auto">Re-centre</button>
      <button class="ph-rec" id="phRec" aria-label="Record" style="pointer-events:auto"></button><span style="width:92px"></span></div>
    <div id="phMsg" style="text-align:center;margin-top:8px;font-size:12px;opacity:.85;min-height:16px"></div>`;
  const zL = $('div'); zL.className = 'ph-zone'; zL.style.cssText = 'left:0;width:50%'; zL.innerHTML = '<div class="hint">move</div>';
  const zR = $('div'); zR.className = 'ph-zone'; zR.style.cssText = 'right:0;width:50%'; zR.innerHTML = '<div class="hint">up / down · turn</div>';
  const sheet = $('div'); sheet.className = 'ph-sheet'; const revBox = $('div'), setBox = $('div'), trBox = $('div'); setBox.className = trBox.className = 'ph-set'; sheet.append(trBox, setBox, revBox);
  const start = $('div'); start.id = 'phStart';
  // the phone home (Tim, 2 Dec 2026): the board link opened on the phone lands here. Act goes straight to the acting room; Move the
  // camera is the phone cam. The link to the computer is made once (QR on the computer) and remembered; after that it links by itself.
  const standalone = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone;
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent);
  start.innerHTML = `<div class="hm-in"><div class="hm-t">${(P.title || 'Previz')}</div><div class="hm-s">${SH.length} shots · ${((SH.at(-1).f[1] - SH[0].f[0]) / 24).toFixed(1)} s</div>
    <button class="hm-b go" id="phAct"><span>🎬</span><b>Act a shot</b><small>Record yourself with the front or back camera, in time with the board</small></button>
    <button class="hm-b" id="phGo"><span>🎥</span><b>Move the camera</b><small>Use the phone as the camera for a shot's move</small></button>
    <button class="hm-b" id="phPost"><span>🎞️</span><b>Post cam on a clip</b><small>Handheld and zooms over a finished clip, for the edit</small></button>
    <button class="hm-b" id="phCloud"><span>☁️</span><b>Cloud</b><small id="phCloudS">Sign in to keep every take in your private cloud</small></button>
    <div class="hm-link" id="phLinkBox"></div>
    ${standalone ? '' : `<div class="hm-tip">${ios ? 'Full screen: tap <b>Share</b> then <b>Add to Home Screen</b>, and open the board from there.' : 'Tip: add this page to your Home Screen to open it full screen.'}</div>`}
    <div id="phWhy" class="hm-tip"></div></div>`;
  document.body.append(zL, zR, top, bot, sheet, start);
  const g = id => document.getElementById(id), msg = t => { g('phMsg').textContent = t; };
  const linkState = () => { const b = g('phLinkBox'); if (!b) return;
    b.innerHTML = conn && conn.open ? '<div class="hm-lr"><span><b>● Linked to your computer.</b><br>Takes and camera moves are saved there.</span><button class="hm-sm" id="phPair">Change</button></div>'
      : LINK ? '<div class="hm-lr"><span>Looking for your computer...<br>Open the board there with <b>?edit</b>. Until then, takes are saved on this phone.</span><button class="hm-sm" id="phPair">Change</button></div>'
      : '<div>Optional: link to your computer so takes and camera moves are saved there. Acting works without it.</div><button class="hm-b2" id="phPair">🔗 Connect to computer</button>';
    const pb = g('phPair'); if (pb) pb.onclick = pairOpen; };
  const fullscreen = () => { const d = document.documentElement; try { if (!document.fullscreenElement && d.requestFullscreen) d.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } catch (e) {} };
  const home = () => { start.style.display = 'flex'; linkState(); };
  // Connect to computer (Tim, 2 Dec 2026: "add a button for connecting to pc before film"): scan the computer's QR here in the page
  // (rear camera), or type the short code shown under it. Remembered after the first time.
  const pair = $('div'); pair.id = 'phPairSheet'; pair.innerHTML = `<div class="pp-in"><b style="font-size:20px">Connect to computer</b>
    <div class="pp-dim">On the computer: open the board, click <b>Phone cam</b>. Point this phone at the QR code, or type the code under it.</div>
    <div class="pp-cam"><video playsinline muted></video><div class="pp-aim"></div></div>
    <div class="pp-row"><input id="ppCode" placeholder="code, e.g. gwawp2" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="12"><button id="ppGo">Connect</button></div>
    <div class="pp-dim" id="ppMsg"></div><button id="ppCancel" class="pp-cancel">Cancel</button></div>`;
  document.body.appendChild(pair);
  let pairStream = null, pairT = 0;
  const pairClose = () => { pair.style.display = 'none'; clearInterval(pairT); if (pairStream) pairStream.getTracks().forEach(t => t.stop()); pairStream = null; linkState(); };
  const useCode = code => { code = String(code || '').trim().toLowerCase().replace(/[^a-z0-9]/g, ''); if (code.length < 4) { g('ppMsg').textContent = 'That code looks too short.'; return; }
    LINK = code; localStorage.setItem(KEY + '-phone-code', code); history.replaceState(null, '', location.pathname + '?phone=' + code + (window.__PROJ ? '&k=' + encodeURIComponent(KEY) : ''));
    g('ppMsg').textContent = 'Connecting...'; if (peerNow) { try { peerNow.destroy(); } catch (e) {} peerNow = null; } conn = null; linkUp();
    const t0 = Date.now(), w = setInterval(() => { if (conn && conn.open) { clearInterval(w); pairClose(); msg('Linked to your computer.'); }
      else if (Date.now() - t0 > 15000) { clearInterval(w); g('ppMsg').textContent = 'Computer not found. Is the board open there with Phone cam clicked, and is it the same code?'; } }, 300); };
  async function pairOpen() { pair.style.display = 'flex'; g('ppMsg').textContent = ''; g('ppCode').value = '';
    try { await load('vendor/camtake/jsQR.js'); pairStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } });
      const v = pair.querySelector('video'); v.srcObject = pairStream; await v.play(); const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
      pairT = setInterval(() => { if (!v.videoWidth || !window.jsQR) return; const sc = 480 / Math.max(v.videoWidth, v.videoHeight); c.width = v.videoWidth * sc; c.height = v.videoHeight * sc;
        x.drawImage(v, 0, 0, c.width, c.height); const r = window.jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
        if (r && r.data) { const m = r.data.match(/[?&]phone=([a-z0-9]+)/i); if (m) { clearInterval(pairT); if (navigator.vibrate) navigator.vibrate(30); useCode(m[1]); } else g('ppMsg').textContent = 'That QR is not a board link.'; } }, 250); }
    catch (e) { pair.querySelector('.pp-cam').style.display = 'none'; g('ppMsg').textContent = 'No camera for scanning here: type the code instead.'; } }
  g('ppGo').onclick = () => useCode(g('ppCode').value); g('ppCode').onkeydown = e => { if (e.key === 'Enter') useCode(g('ppCode').value); }; g('ppCancel').onclick = pairClose;
  let peerNow = null;
  const ids = SH.map(s => s.id); let idx = 0;
  wireSettings(setBox, SET_ROWS);
  g('phGear').onclick = () => { trBox.style.display = 'none'; setBox.style.display = setBox.style.display === 'block' ? 'none' : 'block'; };
  let picking = false;
  const fillTrack = () => { const list = trackables().map(o => o.name);
    trBox.innerHTML = `<b>Tracking</b> <span style="opacity:.7">keeps it in or near the centre, softly</span><div class="ct-row" style="margin:10px 0">
      <button class="ct-chip${track.on ? '' : ' on'}" data-tr="">Off</button>${list.map(n => `<button class="ct-chip${track.on && track.name === n ? ' on' : ''}" data-tr="${n}">${n}</button>`).join('')}
      ${track.on && !list.includes(track.name) ? `<button class="ct-chip on" data-tr="${track.name}">${track.name}</button>` : ''}<button class="ct-chip" data-tr="__pick">Tap on the frame</button></div><div class="trs"></div>`;
    wireSettings(trBox.querySelector('.trs'), TRACK_ROWS, false); };
  trBox.addEventListener('click', e => { const v = e.target.dataset.tr; if (v == null) return;
    if (v === '__pick') { picking = true; trBox.style.display = 'none'; msg('Tap what to track.'); return; }
    if (!v) setTrack(null); else if (!(track.on && track.name === v)) setTrack(trackables().find(o => o.name === v), null, v); fillTrack(); });
  g('phTrack').onclick = () => { setBox.style.display = 'none'; if (trBox.style.display === 'block') { trBox.style.display = 'none'; return; } fillTrack(); trBox.style.display = 'block'; };

  // gyro: device orientation to a camera quaternion (the standard three.js method), relative to where you held the phone at
  // Re-centre, scaled by Look sensitivity; the right stick adds a turn on top
  const zee = new THREE.Vector3(0, 0, 1), eul = new THREE.Euler(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(-Math.sqrt(.5), 0, 0, Math.sqrt(.5));
  let dev = null, devRef = null, base = new THREE.Quaternion(), gyro = false, turn = 0; const helpQ = new THREE.Quaternion();   // helpQ: the tracking's accumulated pull
  const devQuat = o => { const d = THREE.MathUtils.degToRad, so = d(((screen.orientation && screen.orientation.angle) || window.orientation || 0) + (window.__rot ? 90 : 0));
    const q = new THREE.Quaternion(); eul.set(d(o.beta || 0), d(o.alpha || 0), -d(o.gamma || 0), 'YXZ'); q.setFromEuler(eul); q.multiply(q1); q.multiply(q0.setFromAxisAngle(zee, -so)); return q; };
  addEventListener('deviceorientation', e => { if (e.alpha == null && e.beta == null) return; gyro = true; dev = devQuat(e); if (!devRef) devRef = dev.clone(); });
  const aimQuat = () => { const q = base.clone(); if (dev && devRef) q.multiply(scaleRot(devRef.clone().invert().multiply(dev), S.look));
    return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn).multiply(q); };
  const recentre = () => { base.copy(helpQ.clone().multiply(aimQuat())); helpQ.identity(); turn = 0; devRef = dev ? dev.clone() : null; };
  const toMm = v => Math.round(12 * Math.pow(200 / 12, v)), toV = mm => Math.log(mm / 12) / Math.log(200 / 12);
  g('phLens').oninput = e => { rig.lens = toMm(+e.target.value); };
  // landscape option: Android can lock the screen from the page (in full screen); iPhone can't, so it tells you to turn the phone
  // (with Rotation Lock off). The choice is remembered. When the phone turns, the gyro re-centres so the camera does not jump.
  const ORI = KEY + '-phone-ori', wantLand = () => localStorage.getItem(ORI) === 'land', isLand = () => matchMedia('(orientation: landscape)').matches;
  const setCwL = () => { const c = document.querySelector('#stage canvas'); document.body.style.setProperty('--cwL', (c && c.offsetWidth ? c.offsetWidth : innerHeight * 0.5625) + 'px'); };
  const lockOri = async () => { try { fullscreen(); if (screen.orientation && screen.orientation.lock) { await screen.orientation.lock(wantLand() ? 'landscape' : 'portrait'); return true; } } catch (e) {} return false; };
  const oriLabel = () => { g('phOri').textContent = wantLand() ? '▯' : '▭'; g('phOri').title = wantLand() ? 'Back to upright' : 'Hold the phone sideways'; };
  // the page turns itself when Sideways is on but the screen did not rotate; the gyro and the thumbs are turned to match
  const oriApply = () => { const phys = isLand(), rot = wantLand() && !phys, was = !!window.__rot; window.__rot = rot;
    document.documentElement.classList.toggle('rot', rot); document.body.classList.toggle('land', phys || rot);
    requestAnimationFrame(() => { setCwL(); dispatchEvent(new Event('resize')); }); if (was !== rot && dev) devRef = null; };
  g('phOri').onclick = async () => { localStorage.setItem(ORI, wantLand() ? 'port' : 'land'); oriLabel(); oriApply();
    await lockOri(); oriApply(); msg(wantLand() ? 'Sideways: turn the phone so the top is on your left. Left thumb moves, right thumb height and turn.' : 'Upright.'); };
  oriLabel(); oriApply();
  matchMedia('(orientation: landscape)').addEventListener('change', () => { setTimeout(() => { oriApply(); if (dev) devRef = null; }, 350); });
  addEventListener('resize', setCwL); setCwL();
  window.__phoneOriLock = lockOri;

  // half-screen floating sticks: touch anywhere on a half, the stick appears under your thumb
  const sheetOpen = () => review.open || setBox.style.display === 'block' || trBox.style.display === 'block';
  const pt = e => window.__rot ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
  const stick = (zone, cb) => { const baseEl = $('div'); baseEl.className = 'ph-base'; const knob = $('div'); knob.className = 'ph-knob'; document.body.append(baseEl, knob);
    let id = null, cx = 0, cy = 0;
    const mv = e => { if (e.pointerId !== id) return; const R = S.stick, p = pt(e); let x = p.x - cx, y = p.y - cy; const l = Math.hypot(x, y); if (l > R) { x *= R / l; y *= R / l; }
      knob.style.left = (cx + x) + 'px'; knob.style.top = (cy + y) + 'px'; const dz = v => Math.abs(v) < 0.08 ? 0 : v; cb(dz(x / R), dz(y / R)); };
    zone.addEventListener('pointerdown', e => { if (picking) { picking = false; msg(pickAt(e.clientX, e.clientY) ? `Tracking ${track.name}.` : 'Nothing there to track.'); return; }
      if (id != null || sheetOpen()) return; id = e.pointerId; zone.setPointerCapture(id); const p0 = pt(e); cx = p0.x; cy = p0.y; const R = S.stick;
      Object.assign(baseEl.style, { display: 'block', left: (cx - R) + 'px', top: (cy - R) + 'px', width: 2 * R + 'px', height: 2 * R + 'px' }); knob.style.display = 'block'; mv(e); });
    zone.addEventListener('pointermove', mv);
    const up = e => { if (e.pointerId !== id) return; id = null; baseEl.style.display = knob.style.display = 'none'; cb(0, 0); };
    zone.addEventListener('pointerup', up); zone.addEventListener('pointercancel', up); };
  let mx = 0, my = 0, rx = 0, ry = 0;

  // link to the computer
  let conn = null, lastStart = null;
  const send = m => { if (conn && conn.open) conn.send(m); };
  window.__phoneSend = send; window.__phoneLinked = () => !!(conn && conn.open);
  const useStart = (id, c) => { setShot(id, c); base.copy(rig.raw); turn = 0; helpQ.identity(); devRef = dev ? dev.clone() : null; g('phLens').value = toV(rig.lens); clock.t0 = performance.now(); };
  const review = makeReview(revBox, {
    send: (id, frames) => { if (!(conn && conn.open)) { msg('Not linked to the computer: open Phone cam there and scan again.'); return; } send({ t: 'take', id, frames }); },
    retake: () => { useStart(rig.id, lastStart); startRec(); g('phRec').classList.add('on'); }, closed: () => { bot.style.display = ''; } });
  stick(zL, (x, y) => { mx = x; my = y; }); stick(zR, (x, y) => { rx = x; ry = y; });
  const openShot = i => { idx = (i + ids.length) % ids.length; const id = ids[idx]; g('phShot').textContent = '#' + id; clock.rec = null; g('phRec').classList.remove('on'); if (review.open) review.close();
    lastStart = null; if (conn && conn.open) send({ t: 'shot', id }); else useStart(id, null); };
  g('phHome').onclick = () => { clock.rec = null; g('phRec').classList.remove('on'); home(); };
  g('phPrev').onclick = () => openShot(idx - 1); g('phNext').onclick = () => openShot(idx + 1);
  g('phReset').onclick = () => openShot(idx); g('phAim').onclick = () => { recentre(); msg('Re-centred: hold the phone where it is comfortable.'); };
  const stopRec = () => { const r = clock.rec; clock.rec = null; g('phRec').classList.remove('on');
    if (!r || r.phase !== 'rec' || r.sm.length < 12) { msg('Too short, nothing kept.'); return; }
    bot.style.display = 'none'; setBox.style.display = 'none'; review.add(r.sm, rig.id); msg(''); };
  g('phRec').onclick = () => { if (clock.rec) return stopRec();
    msg(conn && conn.open ? '' : 'Not linked yet: you can record, but sending needs Phone cam open on the computer.'); startRec(); g('phRec').classList.add('on'); };
  const linkUp = async () => { await load('vendor/camtake/peerjs.min.js'); const peer = new window.peerjs.Peer(); peerNow = peer;
    let retryT = null; const tryAgain = () => { if (retryT || peerNow !== peer) return; retryT = setTimeout(() => { retryT = null; if (conn || peerNow !== peer) return; try { if (peer.disconnected) peer.reconnect(); } catch (e) {} connectTo(); }, 3000); };
    const connectTo = () => { const c = peer.connect('ais-' + KEY + '-' + LINK, { reliable: true }); c.on('error', () => {}); c.on('close', () => { if (conn === c || !conn) tryAgain(); }); wire(c); };
    peer.on('open', () => connectTo());
    const wire = c => {
      c.on('open', () => { conn = c; localStorage.setItem(KEY + '-phone-code', LINK); linkState(); g('phLink').textContent = '● linked'; g('phLink').style.color = '#6fdc8c'; send({ t: 'shot', id: ids[idx] }); });
      c.on('data', m => { if (m.t === 'start' && m.durs && window.__applyDurs) window.__applyDurs(m.durs);
        if (m.t === 'start' && m.id === ids[idx] && !clock.rec && !review.open) { lastStart = m.c; useStart(m.id, m.c); }
        if (m.t === 'actsaved' && window.__actReply) window.__actReply(m);
        if (m.t === 'saved') { if (m.ok) { review.close(); msg(`Take saved to shot ${m.id} on the computer.`); } else msg('The computer could not save the take.'); }
        if (m.t === 'undone') msg(m.ok ? 'Take undone.' : 'Nothing to undo.'); });
      c.on('close', () => { if (conn === c) { conn = null; linkState(); g('phLink').textContent = 'reconnecting...'; g('phLink').style.color = ''; } });
    };
    peer.on('error', e => { if (!conn) g('phLink').textContent = e.type === 'peer-unavailable' ? 'computer not found' : 'link problem: ' + e.type; linkState(); tryAgain(); }); };
  // Post cam runs inside the app, in a full-screen layer (postcam.html?embed=1); it reads clips from and saves moves to the cloud
  g('phPost').onclick = () => { fullscreen(); let o = document.getElementById('pcLayer');
    if (!o) { o = document.createElement('iframe'); o.id = 'pcLayer'; o.allow = 'fullscreen; accelerometer; gyroscope; autoplay';
      o.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:80;background:#000'; document.body.appendChild(o); }
    o.src = 'postcam.html?embed=1&v=' + Date.now(); o.style.display = 'block'; };
  addEventListener('message', e => { if (e.data === 'postcam-close') { const o = document.getElementById('pcLayer'); if (o) { o.style.display = 'none'; o.src = 'about:blank'; } } });
  g('phCloud').onclick = () => window.__cloud ? window.__cloud.open() : null;
  const cloudLine = st => { const el = document.getElementById('phCloudS'); if (!el) return;
    el.textContent = !st.user ? 'Sign in to keep every take in your private cloud' : st.pending ? `Saving ${st.pending}... (${st.user.email})` : `Every take is saved (${st.user.email})`; };
  if (window.__cloud) window.__cloud.onChange(cloudLine); else addEventListener('cloud-ready', () => window.__cloud.onChange(cloudLine));
  g('phAct').onclick = () => { fullscreen(); start.style.display = 'none'; window.__actFromHome = true; window.__act && window.__act.open(); };
  window.__phoneHome = home;
  g('phGo').onclick = async () => { fullscreen(); if (localStorage.getItem(KEY + '-phone-ori') === 'land' && window.__phoneOriLock) window.__phoneOriLock();
    try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) { const p = await DeviceOrientationEvent.requestPermission(); if (p !== 'granted') throw new Error('denied'); } }
    catch (e) { g('phWhy').textContent = 'Motion access was refused: you can still aim with the right stick. Allow motion in Safari settings and reload to use the gyro.'; }
    start.style.display = 'none'; setTimeout(() => { if (!gyro) msg('No gyro on this device: turn with the right stick.'); }, 1500); };
  useStart(ids[0], null); if (LINK) linkUp(); else { g('phLink').textContent = 'not linked'; linkState(); }

  // the loop
  let last = performance.now(), sent = 0;
  const tick = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; let c, n, k = 0;
    if (window.__actOpen) { requestAnimationFrame(tick); return; }   // the acting room is open: it drives the board
    if (review.open) { const v = review.view(now); c = v.c; n = v.n; }
    else {
      turn -= rx * dt * 1.4 * S.turn; rig.raw.copy(helpQ).multiply(aimQuat());
      const d = assist(dt, rig.raw, rig.lens); if (d) { helpQ.premultiply(d); rig.raw.premultiply(d); }
      stepRig(dt, { x: mx, y: -ry, z: -my }); c = pose(); g('phMm').textContent = Math.round(rig.lens) + ' mm';
      const t = runClock(now, c); n = t.n; k = t.k || 0; if (t.done) stopRec(); }
    showPose(c); live.id = rig.id;
    window.__clipFrame(rig.id, n, false); overlay(k, '');
    if (now - sent > 33) { sent = now; send({ t: 'pose', id: rig.id, n, k, c: { p: R6(c.p), q: R6(c.q), lens: +c.lens.toFixed(2) }, rec: !!(clock.rec && clock.rec.phase === 'rec'), review: review.open }); }
    requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}

function load(src) { return new Promise((res, rej) => { if (document.querySelector(`script[src="${src}"]`)) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }

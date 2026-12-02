// Acting takes (Tim, 2 Dec 2026: "use the macbook camera and record me act doing the same as the storyboard, so we can capture the
// detailed motion and emotion to feed as reference").
// The Act button opens a recording room for one shot at a time: your webcam cropped to the film's 9:16 frame, the shot's board clip
// beside it, and the board ghosted over your picture so you can match the framing and the pose. Record: a countdown, then the shot's
// clip loops while you act; press R to stop (free length, up to 60 s: do as many tries as you like in one go), then drag the red
// window on the strip to choose the cut you want; the kept file is that cut. Or set the length to one clip: it stops by itself after
// 4 s, and Takes in a row (1, 3 or 5) records several back to back. Each take plays in sync with the board; keep the best one. A kept take is a 9:16
// video of the same length and timing as the shot's board clip, saved as <project>_S<shot>_act_t<n>: into render/acting/ when the
// page runs locally with tools/mp4_sink.py, otherwise as a browser download. Keys: R record or retake, Enter keep, arrows change
// shot, Esc close. Kept takes also stay in this browser: the view menu's "my takes" plays the board with them cut in. The picture is saved as you see it (mirrored by default, so screen direction matches the board).
const wait = (f, max) => new Promise(r => { const t0 = Date.now(), t = setInterval(() => { const v = f(); if (v || (max && Date.now() - t0 > max)) { clearInterval(t); r(v); } }, 50); });
const PHONE = !!new URLSearchParams(location.search).get('phone');
await wait(() => window.__clipFrame && window.__ready); await window.__ready; room();

function room() {
  const P = window.PROJECT || {}, KEY = P.key || 'previz', SH = window.SHOTS, CLIP = 96, W = 608, H = 1080;
  const $ = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const DEF = { count: 3, burst: 1, ghost: 0.3, mirror: true, mic: false, sfx: true, free: true, facing: 'user', camId: '' };
  const S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY + '-act-settings') || '{}')); const saveS = () => localStorage.setItem(KEY + '-act-settings', JSON.stringify(S));
  const kept = JSON.parse(localStorage.getItem(KEY + '-act-kept') || '{}'); const saveKept = () => localStorage.setItem(KEY + '-act-kept', JSON.stringify(kept));
  const css = $('style'); css.textContent = `
    .act { position:fixed; inset:0; z-index:100000; background:#0e0e10; color:#e8e6e3; font:13px/1.45 -apple-system, system-ui, sans-serif; display:none; grid-template-columns:auto auto minmax(260px, 1fr); gap:18px; padding:18px; align-items:start; }
    .act.show { display:grid; }
    .act-cam { position:relative; height:calc(100vh - 36px); aspect-ratio:9 / 16; background:#000; border-radius:8px; overflow:hidden; }
    .act-cam canvas, .act-cam video { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
    .act-cam .ghost { pointer-events:none; mix-blend-mode:screen; }
    .act-cam .badge { position:absolute; left:10px; top:10px; padding:2px 8px; border-radius:3px; font-weight:600; background:#0009; }
    .act-cam .badge.rec { background:#d84b3c; }
    .act-cam.rec { box-shadow:0 0 0 5px #d84b3c; } .act-cam.rec .badge::before { content:'● '; animation:actblink 1s steps(2) infinite; } @keyframes actblink { 50% { opacity:0; } }
    .act-cam .count { position:absolute; inset:0; display:none; align-items:center; justify-content:center; font:700 140px system-ui; text-shadow:0 2px 16px #000; }
    .act-cam .err { position:absolute; inset:0; display:none; align-items:center; justify-content:center; text-align:center; padding:24px; color:#cfcdca; }
    .act-board { width:calc((100vh - 36px) * 0.5 * 0.5625); }
    .act-board canvas { width:100%; aspect-ratio:9 / 16; border-radius:6px; background:#000; display:block; }
    .act-time { position:relative; height:10px; background:#1b1b1d; border-radius:5px; margin-top:8px; overflow:hidden; }
    .act-time .slot { position:absolute; top:0; bottom:0; background:#d84b3c66; } .act-time .head { position:absolute; top:0; bottom:0; width:2px; background:#fff; }
    .act-side { display:flex; flex-direction:column; gap:12px; min-width:0; max-height:calc(100vh - 36px); overflow:auto; }
    .act-side h2 { font-size:16px; margin:0; } .act-dim { color:#8b8a88; font-size:12px; }
    .act-card { border-left:3px solid #d84b3c; background:#232326; border-radius:4px; padding:8px 10px; }
    .act-row { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
    .act-b { background:#2b2b2f; color:#e8e6e3; border:1px solid #3a3a3f; border-radius:5px; padding:6px 12px; cursor:pointer; font:inherit; }
    .act-b.on { background:#d84b3c; border-color:#d84b3c; color:#fff; } .act-b:disabled { opacity:.4; cursor:default; }
    .act-chip { padding:3px 9px; border-radius:12px; background:#2b2b2f; border:1px solid #3a3a3f; cursor:pointer; color:#e8e6e3; font:inherit; }
    .act-chip.on { background:#e8e6e3; color:#111; } .act-chip.kept::after { content:' ✓'; color:#6fdc8c; }
    .act-strip { position:relative; height:40px; background:#1b1b1d; border-radius:6px; touch-action:none; overflow:hidden; user-select:none; }
    .act-strip .win { position:absolute; top:0; bottom:0; background:#d84b3c33; border:2px solid #d84b3c; border-radius:6px; cursor:grab; box-sizing:border-box; }
    .act-strip .h { position:absolute; top:0; bottom:0; width:16px; background:#d84b3c; cursor:ew-resize; } .act-strip .h.l { left:-2px; } .act-strip .h.r { right:-2px; }
    .act-strip .ph { position:absolute; top:0; bottom:0; width:2px; background:#fff; pointer-events:none; }
    body.phone .act.show { display:block; padding:0; }
    body.phone .act-cam { position:fixed; inset:0; height:auto; width:auto; aspect-ratio:auto; border-radius:0; }
    body.phone .act-cam canvas, body.phone .act-cam video { object-fit:contain; }
    body.phone .act-board { position:fixed; z-index:3; top:max(10px, env(safe-area-inset-top)); right:10px; width:24vw; } body.phone .act-board .act-dim { display:none; }
    body.phone .act-side { position:fixed; z-index:4; left:0; right:0; bottom:0; max-height:46vh; background:#0e0e10e8; padding:12px; padding-bottom:max(12px, env(safe-area-inset-bottom)); border-radius:12px 12px 0 0; gap:10px; }
    body.phone .act-b { padding:9px 13px; font-size:14px; } body.phone .act-chip { padding:6px 11px; }
    body.phone .act-strip { height:52px; } body.phone .act-strip .h { width:24px; }
    body.phone .act-cam .count { font-size:110px; }
    .act-set { display:grid; grid-template-columns:auto 1fr; gap:8px 12px; align-items:center; }
    .act-set select, .act-set input[type=range] { justify-self:start; }
  `; document.head.appendChild(css);

  const el = $('div', 'act'); el.innerHTML = `
    <div class="act-cam"><canvas class="live" width="${W}" height="${H}"></canvas><video class="take" playsinline muted style="display:none"></video><canvas class="ghost" width="270" height="480"></canvas>
      <div class="badge"></div><div class="count"></div><div class="err"></div></div>
    <div class="act-board"><canvas class="copy" width="270" height="480"></canvas><div class="act-time"><div class="slot"></div><div class="head"></div></div>
      <div class="act-dim" style="margin-top:6px">The board clip for this shot (4 s). The red part is what the cut uses: land the key moment there.</div></div>
    <div class="act-side">
      <div class="act-row"><h2>Act the shot</h2><span style="flex:1"></span><button class="act-b" data-a="flip" style="display:none">Flip camera</button><button class="act-b" data-a="opts">Settings</button><button class="act-b" data-a="close">${PHONE ? 'Close' : 'Close (Esc)'}</button></div>
      <div class="act-row shots"></div>
      <div class="act-card"><b class="ttl"></b><div class="what" style="margin-top:4px"></div><div class="act-dim blocking" style="margin-top:6px"></div></div>
      <div class="act-row"><button class="act-b on" data-a="rec">Record (R)</button><button class="act-b" data-a="keep" disabled>Keep this take (Enter)</button><button class="act-b" data-a="next" disabled>Keep and next shot</button></div>
      <div class="act-row takes"></div>
      <div class="cut" style="display:none"><div class="act-strip"><div class="win"><div class="h l"></div><div class="h r"></div></div><div class="ph"></div></div>
        <div class="act-row" style="margin-top:6px"><span class="act-dim cutinfo"></span><span style="flex:1"></span><button class="act-chip" data-a="fit">4 s</button><button class="act-chip" data-a="all">All</button></div></div>
      <div class="msg act-dim"></div>
      <div class="act-set">
        <span>Countdown</span><select data-s="count"><option value="3">3 s</option><option value="5">5 s</option><option value="10">10 s</option></select>
        <span>Recording length</span><select data-s="free"><option value="1">Free: stop with R, then pick the cut</option><option value="0">One clip (4 s), stops by itself</option></select>
        <span>Takes in a row (one clip only)</span><select data-s="burst"><option value="1">1</option><option value="3">3</option><option value="5">5</option></select>
        <span>Board ghost over you</span><input type="range" data-s="ghost" min="0" max="0.7" step="0.05">
        <span>Mirror (front camera)</span><input type="checkbox" data-s="mirror">
        <span>Record sound</span><input type="checkbox" data-s="mic">
        <span>Beeps (countdown, start, end)</span><input type="checkbox" data-s="sfx">
      </div>
      <div class="act-dim note">A kept take is a 9:16 video with the same length and timing as the board clip, ready to use as the motion and performance reference for this shot.</div>
    </div>`;
  document.body.appendChild(el);
  const q = s => el.querySelector(s), live = q('.live'), lctx = live.getContext('2d'), takeV = q('.take'), ghost = q('.ghost'), gctx = ghost.getContext('2d'), copy = q('.copy'), cctx = copy.getContext('2d');
  const badge = q('.badge'), countEl = q('.count'), errEl = q('.err'), msg = t => { q('.msg').innerHTML = t; };
  const board = document.getElementById('c'), cam = document.createElement('video'); cam.playsInline = true; cam.muted = true;
  for (const i of el.querySelectorAll('[data-s]')) { const k = i.dataset.s; if (i.type === 'checkbox') i.checked = S[k]; else i.value = k === 'free' ? (S[k] ? '1' : '0') : S[k];
    i.oninput = i.onchange = () => { S[k] = i.type === 'checkbox' ? i.checked : k === 'free' ? i.value === '1' : +i.value; saveS(); if (k === 'mic' && st.open) startCam(); }; }

  // sounds (Tim, 2 Dec 2026: "there should be sfx to know that its recording"): a tick per countdown second, a high beep just before
  // recording starts (it ends before the first recorded frame, so it is not in a take with sound on), two beeps when the take ends
  let ac = null; const beep = (f, d = 0.12, at = 0, v = 0.25) => { if (!S.sfx) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02); } catch (e) {} };
  let lastSec = 0, went = false;
  const st = { open: false, idx: 0, phase: 'idle', t0: 0, left: 0, takes: {}, cur: -1, stream: null, rec: null, raf: 0 };   // phase: idle | count | rec | review
  const shot = () => SH[st.idx], list = () => (st.takes[shot().id] = st.takes[shot().id] || []);
  const fileBase = n => `${KEY}_S${shot().id.padStart(2, '0')}_act_t${n}`;
  const mime = ['video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
  const ext = mime.startsWith('video/mp4') ? 'mp4' : 'webm';

  const ui = () => { const s = shot(), sc = window.SCENES[s.scene] || {}, L = s.f[1] - s.f[0], pre = Math.floor((CLIP - L) / 2), tk = list();
    q('.shots').innerHTML = SH.map((x, i) => `<button class="act-chip${i === st.idx ? ' on' : ''}${kept[x.id] ? ' kept' : ''}" data-shot="${i}">#${x.id}</button>`).join('');
    q('.ttl').textContent = `#${s.id} · ${s.size_angle}`; q('.what').textContent = s.purpose; q('.blocking').textContent = [sc.blocking && 'Blocking: ' + sc.blocking, sc.mood && 'Mood: ' + sc.mood].filter(Boolean).join(' · ');
    q('.slot').style.left = (pre / CLIP * 100) + '%'; q('.slot').style.width = (L / CLIP * 100) + '%';
    q('.takes').innerHTML = tk.length ? '<span class="act-dim">Takes:</span>' + tk.map((t, i) => `<button class="act-chip${i === st.cur ? ' on' : ''}${t.kept ? ' kept' : ''}" data-take="${i}">${i + 1}</button>`).join('') : '';
    const busy = st.phase === 'count' || st.phase === 'rec', has = st.phase === 'review' && tk[st.cur];
    q('.cut').style.display = has ? '' : 'none'; if (has) drawCut();
    q('[data-a=rec]').textContent = (busy ? 'Stop' : tk.length ? 'Retake' : 'Record') + (PHONE ? '' : ' (R)'); q('[data-a=keep]').disabled = q('[data-a=next]').disabled = !has; };
  // the cut (Tim, 2 Dec 2026: "select the cut i want"): the red window on the strip is the part of the take that is kept
  const curTake = () => list()[st.cur];
  const drawCut = () => { const t = curTake(); if (!t) return; t.len = Math.max(Math.min(0.5, t.dur), Math.min(t.dur, t.len)); t.a = Math.max(0, Math.min(t.dur - t.len, t.a));
    const w = q('.act-strip .win'); w.style.left = (t.a / t.dur * 100) + '%'; w.style.width = (t.len / t.dur * 100) + '%';
    q('.cutinfo').textContent = `Take is ${t.dur.toFixed(1)} s · cut: from ${t.a.toFixed(1)} s, ${t.len.toFixed(1)} s long. Drag the red window, or its ends.`; };
  { const strip = q('.act-strip'); let drag = null;
    strip.addEventListener('pointerdown', e => { const t = curTake(); if (!t) return; const r = strip.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * t.dur, c = e.target.classList;
      let what = c.contains('l') ? 'l' : c.contains('r') ? 'r' : 'm'; if (!c.contains('win') && what === 'm') { t.a = x - t.len / 2; drawCut(); }
      drag = { what, x0: x, a0: t.a, len0: t.len }; strip.setPointerCapture(e.pointerId); takeV.pause(); e.preventDefault(); });
    strip.addEventListener('pointermove', e => { const t = curTake(); if (!drag || !t) return; const r = strip.getBoundingClientRect(), d = (e.clientX - r.left) / r.width * t.dur - drag.x0;
      if (drag.what === 'm') t.a = drag.a0 + d;
      if (drag.what === 'l') { const end = drag.a0 + drag.len0; t.a = Math.max(0, Math.min(end - 0.5, drag.a0 + d)); t.len = end - t.a; }
      if (drag.what === 'r') t.len = Math.max(0.5, drag.len0 + d);
      drawCut(); takeV.currentTime = drag.what === 'r' ? t.a + t.len - 0.03 : t.a; });
    const up = () => { if (!drag) return; drag = null; const t = curTake(); if (t && st.phase === 'review') { takeV.currentTime = t.a; takeV.play().catch(() => {}); } };
    strip.addEventListener('pointerup', up); strip.addEventListener('pointercancel', up); }
  // the kept file is the cut itself: the chosen part is played once and recorded again (takes as long as the cut)
  const cutBlob = t => new Promise((res, rej) => { const v = document.createElement('video'); v.playsInline = true; v.muted = !t.audio; v.src = t.url;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    v.onerror = () => rej(new Error('could not read the take'));
    v.onloadedmetadata = () => { v.currentTime = t.a; };
    v.onseeked = () => { v.onseeked = null; const out = c.captureStream(30);
      if (t.audio) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const src = ac.createMediaElementSource(v), dst = ac.createMediaStreamDestination(); src.connect(dst); dst.stream.getAudioTracks().forEach(a => out.addTrack(a)); } catch (e) {} }
      const r = new MediaRecorder(out, { mimeType: mime, videoBitsPerSecond: PHONE ? 5e6 : 8e6 }), ch = []; r.ondataavailable = e => e.data.size && ch.push(e.data);
      r.onstop = () => res(new Blob(ch, { type: mime.split(';')[0] })); x.drawImage(v, 0, 0, W, H); r.start();
      v.play().then(() => { const end = t.a + t.len, chk = () => { x.drawImage(v, 0, 0, W, H); if (v.ended || v.currentTime >= end - 0.02) { v.pause(); r.stop(); } else requestAnimationFrame(chk); }; chk(); }).catch(rej); }; });
  // where the shot starts inside a kept take, so "my takes" lines it up: a one-clip take starts at the clip's start (the shot sits in
  // its middle); in a free take the board clip loops, so the cut start is somewhere in that loop
  const offsetOf = (t, sh) => { const L = sh.f[1] - sh.f[0], pre = Math.floor((CLIP - L) / 2); if (!t.free) return (pre - Math.round(t.a * 24)) / 24;
    let o = (pre - Math.round(t.a * 24) % CLIP) / 24; if (o < 0) o += CLIP / 24; return o <= t.len ? o : 0; };
  const showLive = on => { live.style.display = on ? '' : 'none'; takeV.style.display = on ? 'none' : ''; ghost.style.display = on ? '' : 'none'; if (on) takeV.pause(); };
  const review = i => { const t = list()[i]; if (!t) { st.phase = 'idle'; st.cur = -1; showLive(true); return ui(); } st.cur = i; st.phase = 'review'; takeV.src = t.url; takeV.currentTime = 0; takeV.play().catch(() => {}); showLive(false); ui(); };
  const setShot = i => { if (st.phase === 'count' || st.phase === 'rec') stopRec(true); st.idx = (i + SH.length) % SH.length; st.phase = 'idle'; st.cur = -1; st.t0 = performance.now(); showLive(true);
    const tk = list(); if (tk.length) review(tk.length - 1); else ui(); };

  async function startCam() { stopCam(); errEl.style.display = 'none';
    // phone: front or rear camera (Flip camera); computer: whichever cameras it has, in turn
    const video = { width: { ideal: 1920 }, height: { ideal: 1080 } }; if (PHONE) video.facingMode = { ideal: S.facing }; else if (S.camId) video.deviceId = { exact: S.camId };
    try { st.stream = window.__actFake ? fakeStream() : await navigator.mediaDevices.getUserMedia({ video, audio: !!S.mic }).catch(e => { if (S.camId && !PHONE) { S.camId = ''; saveS(); return navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: !!S.mic }); } throw e; });
      cam.srcObject = st.stream; await cam.play();
      const tr = st.stream.getVideoTracks()[0], set = tr && tr.getSettings ? tr.getSettings() : {}; st.front = PHONE ? (set.facingMode ? set.facingMode === 'user' : S.facing === 'user') : true;
      try { st.cams = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); } catch (e) { st.cams = []; }
      q('[data-a=flip]').style.display = PHONE || st.cams.length > 1 ? '' : 'none'; }
    catch (e) { errEl.style.display = 'flex'; errEl.textContent = e.name === 'NotAllowedError' ? 'Camera access was refused. Allow the camera for this page in the address bar, then open Act again.' : 'No camera found: ' + (e.message || e.name); } }
  const stopCam = () => { if (st.stream) st.stream.getTracks().forEach(t => t.stop()); st.stream = null; cam.srcObject = null; };
  function fakeStream() { const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const x = c.getContext('2d');   // test picture, no camera
    const t = setInterval(() => { if (!st.open) return clearInterval(t); x.fillStyle = '#234'; x.fillRect(0, 0, 1280, 720); x.fillStyle = '#fc6'; x.beginPath(); x.arc(640 + 200 * Math.sin(performance.now() / 500), 360, 80, 0, 7); x.fill(); }, 33); return c.captureStream(30); }

  const startRec = () => { if (!st.stream) return msg('The camera is not on.'); beep(440, 0.01, 0, 0.0001); st.left = S.free ? 1 : S.burst; beginCount(); };
  const beginCount = () => { lastSec = 0; went = false; st.phase = 'count'; st.t0 = performance.now() + S.count * 1000; showLive(true); ui(); };
  const beginRec = now => { const out = live.captureStream(30); if (S.mic) st.stream.getAudioTracks().forEach(t => out.addTrack(t));
    const chunks = [], began = performance.now(), r = new MediaRecorder(out, { mimeType: mime, videoBitsPerSecond: PHONE ? 5e6 : 8e6 }); st.rec = r; r.ondataavailable = e => e.data.size && chunks.push(e.data);
    r.onstop = () => { if (r.drop) return; const blob = new Blob(chunks, { type: mime.split(';')[0] }), tk = list(); const dur = Math.max(0.5, (performance.now() - began) / 1000); tk.push({ blob, url: URL.createObjectURL(blob), kept: false, dur, a: 0, len: Math.min(dur, CLIP / 24), free: !!S.free, audio: !!S.mic }); if (tk.length > 8) URL.revokeObjectURL(tk.shift().url);
      beep(880, 0.1); beep(880, 0.1, 0.16); st.left--; if (st.left > 0 && st.open) beginCount(); else { review(list().length - 1); msg('Watch the take against the board. Drag the red window to choose the cut you want, then keep it, or retake.'); } };
    r.start(); st.phase = 'rec'; st.t0 = now; ui(); };
  const stopRec = drop => { const r = st.rec; st.rec = null; st.left = drop ? 0 : st.left; if (r && r.state !== 'inactive') { r.drop = !!drop; r.stop(); } if (drop) { st.phase = 'idle'; st.t0 = performance.now(); ui(); } };

  // computer: into the project folder through the board helper, or a download when it is not running; then into "my takes"
  async function deliver(id, name, blob, off) { const e = /mp4/.test(blob.type) ? 'mp4' : 'webm'; let where = '', file = `${name}.${e}`;
    await wait(() => window.__srvUp !== undefined, 4000);   // the project check runs on load
    if (window.__srvUp) { const c = new AbortController(), tm = setTimeout(() => c.abort(), 60000);
      try { const r = await fetch(`${window.__SRV}/act/${name}.${e}`, { method: 'POST', body: blob, signal: c.signal }); if (r.ok) { file = await r.text(); where = 'the project: ' + file; } } catch (x) {} clearTimeout(tm); }
    if (!where) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file; a.click(); where = `your Downloads folder as ${file}`; }
    keptNow = true; store(id, blob); kept[id] = { file, off }; saveKept(); return where; }
  window.__actReceive = async (id, name, ext, buf, off) => { const where = await deliver(id, name, new Blob([buf], { type: ext === 'mp4' ? 'video/mp4' : 'video/webm' }), off);
    if (!st.open && viewSel) { viewSel.value = 'takes'; viewSel.dispatchEvent(new Event('change')); const sh = SH.find(x => x.id === id); if (sh && window.__seek) window.__seek(sh.f[0]); } return where; };
  // phone: the take goes to the computer over the phone link (and is saved there); not linked: saved on the phone
  const toComputer = async (id, name, blob, off) => { const e = /mp4/.test(blob.type) ? 'mp4' : 'webm';
    if (!(window.__phoneLinked && window.__phoneLinked())) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${name}.${e}`; a.click(); return `this phone (not linked to the computer) as ${name}.${e}`; }
    msg(`Sending to the computer (${(blob.size / 1e6).toFixed(1)} MB)...`);
    const reply = new Promise((res, rej) => { window.__actReply = res; setTimeout(() => rej(new Error('the computer did not answer')), 120000); });
    window.__phoneSend({ t: 'act', id, name, ext: e, off, buf: await blob.arrayBuffer() }); const m = await reply; window.__actReply = null;
    if (!m.ok) throw new Error('the computer could not save it'); return 'your computer: ' + m.where; };
  async function keep(andNext) { const tk = list(), t = tk[st.cur]; if (!t || st.saving) return; const name = fileBase(st.cur + 1); let where = '', blob = t.blob;
    if (t.a > 0.05 || t.len < t.dur - 0.1) { st.saving = true; msg(`Saving your cut (${t.len.toFixed(1)} s)...`); try { blob = await cutBlob(t); } catch (e) { st.saving = false; return msg('Could not save the cut: ' + e.message); } st.saving = false; }
    const off = offsetOf(t, shot()); st.saving = true; msg('Saving...');
    try { where = PHONE ? await toComputer(shot().id, name, blob, off) : await deliver(shot().id, name, blob, off); } catch (e) { st.saving = false; return msg('Could not save: ' + e.message); } st.saving = false;
    tk.forEach(x => { x.kept = false; }); t.kept = true; keptNow = true; if (PHONE) { kept[shot().id] = { file: name, off }; saveKept(); }
    msg(`Kept take ${st.cur + 1} for shot ${shot().id}: saved to <b>${where}</b>.`);
    if (andNext) { const n = SH.findIndex((x, i) => i > st.idx && !kept[x.id]); setShot(n < 0 ? st.idx + 1 : n); } else ui(); }

  el.addEventListener('click', e => { const t = e.target; if (t.dataset.shot != null) return setShot(+t.dataset.shot); if (t.dataset.take != null) return review(+t.dataset.take);
    const a = t.dataset.a; if (a === 'close') close(); if (a === 'rec') toggleRec(); if (a === 'keep') keep(false); if (a === 'next') keep(true);
    if (a === 'opts') { const o = q('.act-set').style.display === 'none'; q('.act-set').style.display = o ? '' : 'none'; q('.note').style.display = o ? '' : 'none'; }
    if (a === 'flip') { if (PHONE) S.facing = S.facing === 'user' ? 'environment' : 'user'; else { const c = st.cams || [], i = c.findIndex(d => d.deviceId === S.camId); S.camId = c.length ? c[(i + 1) % c.length].deviceId : ''; } saveS(); startCam(); }
    const ct = curTake(); if (ct && a === 'fit') { ct.len = Math.min(ct.dur, CLIP / 24); drawCut(); } if (ct && a === 'all') { ct.a = 0; ct.len = ct.dur; drawCut(); } });
  const toggleRec = () => { if (st.phase === 'rec' && S.free) stopRec(false); else if (st.phase === 'count' || st.phase === 'rec') stopRec(true); else startRec(); };
  addEventListener('keydown', e => { if (!st.open) return; const t = e.composedPath()[0]; if (t && /INPUT|SELECT|TEXTAREA/.test(t.tagName) && e.key !== 'Escape') return;
    const k = e.key; let used = true;
    if (k === 'Escape') close(); else if (k === 'r' || k === 'R') toggleRec(); else if (k === 'Enter') keep(e.shiftKey); else if (k === 'ArrowRight') setShot(st.idx + 1); else if (k === 'ArrowLeft') setShot(st.idx - 1); else used = false;
    if (used) { e.preventDefault(); e.stopPropagation(); } }, true);

  const tick = now => { if (!st.open) return; let n = 0;
    if (st.phase === 'count') { if (now >= st.t0) beginRec(now); else { const sec = Math.ceil((st.t0 - now) / 1000); countEl.style.display = 'flex'; countEl.textContent = sec; if (sec !== lastSec) { lastSec = sec; beep(660, 0.09); }
        if (!went && st.t0 - now <= 220) { went = true; beep(1320, 0.16); } } }
    if (st.phase !== 'count') countEl.style.display = 'none';
    let k = 0;
    if (st.phase === 'rec') { k = n = Math.floor((now - st.t0) / 1000 * 24); if (S.free) { n = k % CLIP; if (k >= 60 * 24) stopRec(false); } else if (n >= CLIP) { n = CLIP - 1; stopRec(false); } }
    else if (st.phase === 'review') { const t = curTake(); if (t) { const c = takeV.currentTime; if (!takeV.paused || takeV.ended) { if (takeV.ended || c >= t.a + t.len - 0.02 || c < t.a - 0.1) { takeV.currentTime = t.a; takeV.play().catch(() => {}); } }
        n = Math.max(0, Math.min(CLIP - 1, Math.floor((takeV.currentTime - t.a) * 24))); q('.act-strip .ph').style.left = (takeV.currentTime / t.dur * 100) + '%'; } }
    else if (st.phase === 'idle') n = Math.floor((now - st.t0) / 1000 * 24) % CLIP;
    window.__clipFrame(shot().id, n, false);   // the board frame for this moment, then copies of it (same task, so the picture is still there)
    cctx.drawImage(board, 0, 0, copy.width, copy.height); gctx.clearRect(0, 0, ghost.width, ghost.height); gctx.drawImage(board, 0, 0, ghost.width, ghost.height); ghost.style.opacity = S.ghost;
    q('.head').style.left = (n / CLIP * 100) + '%';
    if (cam.videoWidth) { const vw = cam.videoWidth, vh = cam.videoHeight, cw = Math.min(vw, vh * W / H), ch = cw * H / W;   // centre crop to 9:16
      lctx.save(); if (S.mirror && st.front !== false) { lctx.translate(W, 0); lctx.scale(-1, 1); } lctx.drawImage(cam, (vw - cw) / 2, (vh - ch) / 2, cw, ch, 0, 0, W, H); lctx.restore(); }
    badge.classList.toggle('rec', st.phase === 'rec'); q('.act-cam').classList.toggle('rec', st.phase === 'rec');
    badge.textContent = st.phase === 'rec' && S.free ? `REC  ${(k / 24).toFixed(1)} s  ·  R to stop` : st.phase === 'rec' ? `REC  ${(n / 24).toFixed(1)} / 4.0 s${S.burst > 1 ? `  ·  take ${S.burst - st.left + 1} of ${S.burst}` : ''}` : st.phase === 'review' ? `Take ${st.cur + 1}` : st.phase === 'count' ? 'Get ready' : 'Rehearse: the board is looping';
    st.raf = requestAnimationFrame(tick); };

  const open = async () => { if (!mime) return alert('This browser cannot record video. Use Chrome.'); window.__stopPlay && window.__stopPlay(); window.__actOpen = st.open = true; el.classList.add('show');
    const id = window.__th ? window.__th.active : window.__shotAt(window.__frameNow ? window.__frameNow() : 0).id; st.idx = Math.max(0, SH.findIndex(s => s.id === id));
    if (PHONE) { q('.act-set').style.display = q('.note').style.display = 'none'; }
    msg(PHONE ? 'Rehearse while the board loops, then tap Record. Flip camera switches front and rear.' : 'Rehearse while the board loops, then press R. Step back so your head and hands fit the frame.'); setShot(st.idx); await startCam(); st.raf = requestAnimationFrame(tick); };
  const close = () => { if (st.phase === 'count' || st.phase === 'rec') stopRec(true); window.__actOpen = st.open = false; el.classList.remove('show'); cancelAnimationFrame(st.raf); takeV.pause(); stopCam();
    if (keptNow && viewSel && [...viewSel.options].some(o => o.value === 'takes')) { keptNow = false; viewSel.value = 'takes'; viewSel.dispatchEvent(new Event('change')); }   // back on the board: your takes are cut in
    window.__seek && window.__seek(shot().f[0]); };
  // ---------- "my takes" view (Tim, 2 Dec 2026): kept takes are stored in this browser and cut into the board's timeline on their shots ----------
  const viewSel = document.getElementById('recmode'), vids = {}; let frameWrap = null, tag = null, keptNow = false;
  const idb = () => new Promise((res, rej) => { const r = indexedDB.open('previz-act', 1); r.onupgradeneeded = () => r.result.createObjectStore('takes'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const addVid = (id, blob) => { let v = vids[id]; if (!v) { v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto';
      v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;border-radius:6px'; frameWrap.insertBefore(v, frameWrap.children[1] || null); vids[id] = v; }
    if (v.src) URL.revokeObjectURL(v.src); v.src = URL.createObjectURL(blob); };
  const store = async (id, blob) => { addVid(id, blob); try { const d = await idb(); d.transaction('takes', 'readwrite').objectStore('takes').put(blob, KEY + ':' + id); } catch (e) { console.warn('take not stored', e); } };
  const forget = async id => { if (vids[id]) { vids[id].remove(); delete vids[id]; } delete kept[id]; saveKept(); try { const d = await idb(); d.transaction('takes', 'readwrite').objectStore('takes').delete(KEY + ':' + id); } catch (e) {} };
  wait(() => document.querySelector('.ct-frame')).then(async w => { frameWrap = w; tag = $('div'); tag.textContent = 'your take'; tag.style.cssText = 'position:absolute;right:10px;top:10px;padding:2px 8px;border-radius:3px;font:600 12px system-ui;color:#fff;background:#0009;line-height:1.5;display:none;pointer-events:none'; w.appendChild(tag);
    try { const d = await idb(), c = d.transaction('takes').objectStore('takes').openCursor(); c.onsuccess = () => { const cur = c.result; if (!cur) return; if (String(cur.key).startsWith(KEY + ':')) addVid(String(cur.key).slice(KEY.length + 1), cur.value); cur.continue(); }; } catch (e) {}
    // takes kept in another browser on this Mac (or sent from the phone): fetched from the project
    setTimeout(async () => { for (const id in kept) { const k = kept[id], file = typeof k === 'object' ? k.file : k; if (vids[id] || !/^render\//.test(file)) continue;
        if (window.__srvUp) try { const r = await fetch(`${window.__SRV}/${file}`); if (r.ok) store(id, await r.blob()); } catch (e) {} } }, 4000);
    let lastF = -1, moved = 0;
    const viewTick = now => { const on = viewSel && viewSel.value === 'takes' && !st.open && !(window.__live && window.__live.id), f = window.__frameNow(), s = on ? window.__shotAt(f) : null, v = s && vids[s.id];
      for (const id in vids) if (vids[id] !== v && vids[id].style.display !== 'none') { vids[id].style.display = 'none'; vids[id].pause(); }
      tag.style.display = v ? '' : 'none';
      if (v) { v.style.display = ''; const k = kept[s.id], L = s.f[1] - s.f[0], off = k && typeof k === 'object' ? k.off : Math.floor((CLIP - L) / 2) / 24, t = Math.max(0, (f - s.f[0]) / 24 + off); if (f !== lastF) moved = now;
        if (now - moved < 150) { if (v.paused) v.play().catch(() => {}); if (Math.abs(v.currentTime - t) > 0.2) v.currentTime = t; }
        else { if (!v.paused) v.pause(); if (Math.abs(v.currentTime - t) > 0.03) v.currentTime = t; } }
      lastF = f; requestAnimationFrame(viewTick); };
    requestAnimationFrame(viewTick); });
  window.__act = { open, close, st, store, forget };
  if (PHONE) { wait(() => document.getElementById('phGear')).then(g => { const pb = $('button'); pb.textContent = 'Act'; pb.title = 'Record yourself acting a shot (front or rear camera)'; g.parentNode.insertBefore(pb, g); pb.onclick = open; }); return; }
  const controls = document.getElementById('controls'); if (!controls) return;
  const b = $('button'); b.textContent = 'Act'; b.title = 'Record yourself acting this shot with the webcam, in time with the board (motion and performance reference)';
  b.style.cssText = 'background:#2b2b2f;color:#e8e6e3;border:1px solid #3a3a3f;border-radius:4px;padding:4px 10px;cursor:pointer;font:inherit';
  controls.insertBefore(b, document.getElementById('tc')); b.onclick = open;
}

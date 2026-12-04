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
  const P = window.PROJECT || {}, KEY = P.key || 'previz', SH = window.SHOTS, CLIP = window.__CLIP || 96, W = 608, H = 1080;
  const $ = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const DEF = { count: 3, burst: 1, ghost: 0.3, mirror: true, mic: false, sfx: true, free: true, facing: 'user', camId: '' };
  const S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY + '-act-settings') || '{}')); const saveS = () => localStorage.setItem(KEY + '-act-settings', JSON.stringify(S));
  const kept = JSON.parse(localStorage.getItem(KEY + '-act-kept') || '{}'); const saveKept = () => localStorage.setItem(KEY + '-act-kept', JSON.stringify(kept));
  // Layout v2 (Tim, 2 Dec 2026: "redesign the current uxui and improve it for more convenient and intuitive"): a camera app.
  // The 9:16 frame on top with nothing covering it, the board as a small picture-in-picture inside it, the shot picker in the top bar,
  // one big record button, and only the buttons that make sense right now (record, or the cut and Keep after a take).
  const css = $('style'); css.textContent = `
    .act { position:fixed; inset:0; z-index:100000; background:#000; color:#f2f0ed; font:14px/1.4 -apple-system, system-ui, sans-serif; display:none;
      flex-direction:column; align-items:center; -webkit-user-select:none; user-select:none; -webkit-tap-highlight-color:transparent; }
    .act.show { display:flex; }
    .act button { font:inherit; color:inherit; cursor:pointer; -webkit-tap-highlight-color:transparent; }
    .act-vf { position:relative; flex:none; aspect-ratio:9 / 16; width:min(100vw, calc((100dvh - var(--dock, 232px) - env(safe-area-inset-top)) * 0.5625)); margin-top:env(safe-area-inset-top);
      background:#111; overflow:hidden; border-radius:12px; transition:box-shadow .15s; }
    .act-vf canvas.live, .act-vf video.take, .act-vf canvas.ghost { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
    .act-vf .ghost { pointer-events:none; mix-blend-mode:screen; }
    .act-vf.rec { box-shadow:inset 0 0 0 4px #ff3b30; }
    .act-top { position:absolute; left:0; right:0; top:0; display:flex; align-items:center; gap:8px; padding:10px; background:linear-gradient(#000a, #0000); z-index:3; }
    .act-ico { width:38px; height:38px; flex:none; border-radius:50%; border:0; background:#0007; display:grid; place-items:center; font-size:18px; line-height:1; backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); }
    .act-pill { flex:1; min-width:0; border:0; background:#0007; border-radius:19px; height:38px; padding:0 14px; display:flex; align-items:center; gap:6px; backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); }
    .act-pill b { flex:none; } .act-pill span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; opacity:.85; } .act-pill i { margin-left:auto; font-style:normal; opacity:.7; }
    .act-pip { position:absolute; right:10px; top:58px; width:27%; z-index:2; border-radius:8px; overflow:hidden; box-shadow:0 2px 10px #0008; background:#000; }
    .act-pip canvas { display:block; width:100%; aspect-ratio:9 / 16; }
    .act-time { position:relative; height:4px; background:#fff3; } .act-time .slot { position:absolute; top:0; bottom:0; background:#ff3b30; } .act-time .head { position:absolute; top:-3px; bottom:-3px; width:2px; background:#fff; }
    .act-state { position:absolute; left:10px; top:58px; z-index:2; padding:4px 10px; border-radius:12px; background:#0008; font-weight:600; font-size:13px; }
    .act-state.rec { background:#ff3b30; } .act-state.rec::before { content:'● '; animation:actblink 1s steps(2) infinite; } @keyframes actblink { 50% { opacity:.2; } }
    .act-play { position:absolute; left:50%; top:50%; z-index:3; width:84px; height:84px; margin:-42px 0 0 -42px; border-radius:50%; background:#000a; display:none; place-items:center; font-size:34px; padding-left:6px; box-sizing:border-box; cursor:pointer; }
    .act-vf.paused .act-play { display:grid; } .act-vf.reviewing { cursor:pointer; }
    .act-count { position:absolute; inset:0; z-index:4; display:none; align-items:center; justify-content:center; font:700 120px system-ui; text-shadow:0 4px 24px #000a; pointer-events:none; }
    .act-err { position:absolute; inset:0; z-index:4; display:none; align-items:center; justify-content:center; text-align:center; padding:30px; background:#111; color:#ccc; }
    .act-dock { flex:1; width:min(100vw, 560px); display:flex; flex-direction:column; justify-content:flex-start; gap:10px; padding:14px 16px max(12px, env(safe-area-inset-bottom)); min-height:var(--dock, 232px); }
    .act-brief { text-align:center; font-size:13px; color:#cfcdca; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; cursor:pointer; }
    .act-brief.open { white-space:normal; } .act-brief small { display:none; color:#8b8a88; margin-top:4px; } .act-brief.open small { display:block; } .act-brief::after { content:' ⓘ'; color:#8b8a88; }
    .act-ctrl { display:grid; grid-template-columns:1fr auto 1fr; align-items:center; }
    .act-side-b { justify-self:center; border:0; background:none; display:flex; flex-direction:column; align-items:center; gap:4px; font-size:11px; color:#cfcdca; }
    .act-side-b .act-ico { background:#2a2a2d; }
    .act-side-b.on .act-ico { background:#f2f0ed; color:#111; }
    .act-rec { width:78px; height:78px; border-radius:50%; border:4px solid #fff; background:none; padding:5px; }
    .act-rec::after { content:''; display:block; width:100%; height:100%; border-radius:50%; background:#ff3b30; transition:all .2s; }
    .act-rec.on::after { width:44%; height:44%; margin:28%; border-radius:6px; }
    .act-review { display:none; flex-direction:column; gap:10px; }
    .act-dock.reviewing .act-review { display:flex; } .act-dock.reviewing .act-ctrl, .act-dock.reviewing .act-brief { display:none; }
    .act-strip { position:relative; height:48px; background:#1c1c1f; border-radius:10px; touch-action:none; overflow:hidden; }
    .act-strip .win { position:absolute; top:0; bottom:0; background:#ffd60a22; border:3px solid #ffd60a; border-radius:10px; box-sizing:border-box; cursor:grab; }
    .act-strip .h { position:absolute; top:-3px; bottom:-3px; width:20px; background:#ffd60a; cursor:ew-resize; } .act-strip .h.l { left:-3px; border-radius:10px 0 0 10px; } .act-strip .h.r { right:-3px; border-radius:0 10px 10px 0; }
    .act-strip .h::after { content:''; position:absolute; left:8px; top:15px; bottom:15px; width:3px; border-radius:2px; background:#0008; }
    .act-strip .ph { position:absolute; top:0; bottom:0; width:2px; background:#fff; pointer-events:none; }
    .act-row { display:flex; gap:8px; align-items:center; } .act-row .sp { flex:1; }
    .act-dim { color:#8b8a88; font-size:12px; }
    .act-chip { white-space:nowrap; padding:5px 11px; border-radius:14px; background:#2a2a2d; border:0; font-size:13px; }
    .act-chip.on { background:#f2f0ed; color:#111; } .act-chip.kept::after { content:' ✓'; color:#34c759; } .act-chip.on.kept::after { color:#1a7f37; }
    .act-b { flex:1; height:46px; border-radius:12px; border:0; background:#2a2a2d; font-weight:600; font-size:15px; }
    .act-b.go { background:#ffd60a; color:#111; } .act-b:disabled { opacity:.4; }
    .act-msg { text-align:center; font-size:12px; color:#8b8a88; min-height:16px; }
    .act-keys { text-align:center; font-size:11px; color:#5f5e5c; }
    body.phone .act-keys { display:none; }
    .act-sheet { position:fixed; inset:0; z-index:5; background:#0008; display:none; align-items:flex-end; justify-content:center; }
    .act-sheet.show { display:flex; }
    .act-sheet > div { width:min(100vw, 560px); max-height:75dvh; overflow:auto; background:#1c1c1f; border-radius:16px 16px 0 0; padding:8px 16px max(16px, env(safe-area-inset-bottom)); }
    .act-sheet h3 { margin:10px 0 8px; font-size:16px; text-align:center; }
    .act-sheet .grab { width:40px; height:5px; border-radius:3px; background:#555; margin:4px auto 6px; }
    .act-shot { display:flex; gap:10px; width:100%; text-align:left; padding:10px; border:0; border-radius:10px; background:none; align-items:flex-start; }
    .act-shot.on { background:#2a2a2d; } .act-shot b { flex:none; width:34px; } .act-shot span { flex:1; } .act-shot small { display:block; color:#8b8a88; }
    .act-shot em { font-style:normal; color:#34c759; flex:none; }
    .act-set { display:grid; grid-template-columns:1fr auto; gap:14px 12px; align-items:center; padding:6px 2px 10px; }
    .act-set select { background:#2a2a2d; color:#f2f0ed; border:0; border-radius:8px; padding:6px 8px; font:inherit; }
    .act-set input[type=checkbox] { width:22px; height:22px; accent-color:#ffd60a; } .act-set input[type=range] { accent-color:#ffd60a; }
    .act, .act button { touch-action:manipulation; } .act-sheet > div { touch-action:pan-y; overscroll-behavior:contain; -webkit-overflow-scrolling:touch; }
    /* phone: thumb-sized controls (Tim: "the button is still kinda hard to interact") */
    body.phone .act { --dock:270px; } body.phone .act-vf { border-radius:0 0 18px 18px; margin-top:0; padding-top:0; }
    body.phone .act-top { padding:max(10px, env(safe-area-inset-top)) 10px 12px; }
    body.phone .act-ico { width:48px; height:48px; font-size:22px; } body.phone .act-pill { height:48px; border-radius:24px; font-size:15px; }
    body.phone .act-pip { top:calc(max(10px, env(safe-area-inset-top)) + 58px); width:30%; } body.phone .act-state { top:calc(max(10px, env(safe-area-inset-top)) + 58px); font-size:14px; }
    body.phone .act-rec { width:88px; height:88px; } body.phone .act-side-b { font-size:13px; gap:6px; } body.phone .act-side-b .act-ico { width:56px; height:56px; }
    body.phone .act-brief { font-size:15px; } body.phone .act-b { height:56px; font-size:17px; border-radius:14px; }
    body.phone .act-chip { padding:10px 14px; font-size:15px; } body.phone .act-strip { height:60px; } body.phone .act-strip .h { width:28px; }
    /* computer (Tim, 2 Dec 2026: "why the macbook is using the phone version too"): wide layout. The board large beside you to
       compare, your frame in the middle, and a side panel with the shot list, the controls and the cut */
    .act-desk { display:grid; grid-template-columns:auto auto minmax(320px, 400px); gap:22px; height:100vh; width:100%; padding:20px; box-sizing:border-box; align-items:start; justify-content:center; }
    .act-desk .act-vf { width:auto; height:calc(100vh - 40px); margin:0; border-radius:12px; }
    .act-desk .act-pip, .act-desk .act-pill { display:none; }
    .act-ref { display:flex; flex-direction:column; gap:8px; } .act-ref canvas { height:calc((100vh - 40px) * 0.62); aspect-ratio:9 / 16; border-radius:10px; background:#111; display:block; }
    .act-ref .act-time { height:6px; border-radius:3px; } .act-ref .act-dim { max-width:calc((100vh - 40px) * 0.62 * 0.5625); }
    .act-side { display:flex; flex-direction:column; gap:14px; height:calc(100vh - 40px); min-height:0; }
    .act-side .act-top { position:static; background:none; padding:0; }
    .act-side .act-top .act-ico { width:40px; height:40px; background:#2a2a2d; } .act-side h2 { margin:0; font-size:17px; flex:1; }
    .act-side .shots2 { flex:1 1 auto; min-height:120px; overflow:auto; background:#121214; border-radius:12px; padding:4px; }
    .act-side .act-shot { padding:8px 10px; font-size:13px; }
    .act-side .act-dock { width:auto; min-height:0; padding:0; flex:none; }
    .act-side .act-brief { text-align:left; white-space:normal; } .act-side .act-brief small { display:block; } .act-side .act-brief::after { content:''; }
    .act-side .act-rec { width:72px; height:72px; }
    body.phone .act-shot { padding:14px 10px; font-size:16px; } body.phone .act-set { font-size:16px; gap:18px 12px; } body.phone .act-msg { font-size:13px; }
  `; document.head.appendChild(css);

  const el = $('div', 'act'); el.innerHTML = `
    <div class="act-vf"><canvas class="live" width="${W}" height="${H}"></canvas><video class="take" playsinline muted style="display:none"></video><canvas class="ghost" width="270" height="480"></canvas>
      <div class="act-top"><button class="act-ico" data-a="close" title="Close (Esc)">✕</button>
        <button class="act-pill" data-a="shots" title="Choose the shot (left / right arrows)"><b class="ttl"></b><span class="sub"></span><i>▾</i></button>
        <button class="act-ico" data-a="flip" title="Switch camera" style="display:none">⟲</button><button class="act-ico" data-a="opts" title="Settings">⚙</button></div>
      <div class="act-pip" title="The board for this shot. The red part of the bar is what the cut uses"><canvas class="copy" width="270" height="480"></canvas><div class="act-time"><div class="slot"></div><div class="head"></div></div></div>
      <div class="act-play" data-a="pp">▶</div><div class="act-state badge"></div><div class="act-count count"></div><div class="act-err err"></div></div>
    <div class="act-dock">
      <div class="act-brief" data-a="brief"><span class="what"></span><small class="blocking"></small></div>
      <div class="act-ctrl">
        <button class="act-side-b" data-a="takes" title="Your takes for this shot"><span class="act-ico tk">0</span><span>Takes</span></button>
        <button class="act-rec" data-a="rec" title="Record / stop (R)"></button>
        <button class="act-side-b" data-a="ghost" title="Show the board over you"><span class="act-ico">◐</span><span class="gh">Ghost</span></button>
      </div>
      <div class="act-review">
        <div class="act-dim">Drag the yellow box to choose the cut.</div>
        <div class="act-row"><span class="act-dim cutinfo"></span><span class="sp"></span><span class="takes act-row"></span></div>
        <div class="act-strip"><div class="win"><div class="h l"></div><div class="h r"></div></div><div class="ph"></div></div>
        <div class="act-row"><button class="act-chip pp" data-a="pp" title="Play / pause (Space, or tap the picture)">❚❚ Pause</button><button class="act-chip tk2" data-a="takes" title="All takes for this shot">Takes</button><button class="act-chip" data-a="fit">Fit 4 s</button><button class="act-chip" data-a="all">Whole take</button></div>
        <div class="act-row"><button class="act-b" data-a="rec">↺ Retake</button><button class="act-b go" data-a="keep">✓ Keep</button><button class="act-b" data-a="next">Keep, next →</button></div>
      </div>
      <div class="act-msg msg"></div>
      <div class="act-keys">R record / stop · Space play / pause · Enter keep · ← → shot · Esc close</div>
    </div>
    <div class="act-sheet" data-sheet="shots"><div><div class="grab"></div><h3>Choose the shot</h3><div class="shots"></div></div></div>
    <div class="act-sheet" data-sheet="takes"><div><div class="grab"></div><h3>Takes for this shot</h3><div class="tlist"></div>
      <div class="act-dim" style="text-align:center;margin-top:8px">The last 10 takes per shot are kept in this browser. ✓ marks the one in the cut.</div></div></div>
    <div class="act-sheet" data-sheet="opts"><div><div class="grab"></div><h3>Settings</h3>
      <div class="act-set">
        <span>Countdown</span><select data-s="count"><option value="3">3 s</option><option value="5">5 s</option><option value="10">10 s</option></select>
        <span>Recording</span><select data-s="free"><option value="1">Free length, pick the cut after</option><option value="0">One 4 s clip, stops by itself</option></select>
        <span>Takes in a row (4 s clip only)</span><select data-s="burst"><option value="1">1</option><option value="3">3</option><option value="5">5</option></select>
        <span>Board ghost strength</span><input type="range" data-s="ghost" min="0" max="0.7" step="0.05">
        <span>Mirror the front camera</span><input type="checkbox" data-s="mirror">
        <span>Record sound</span><input type="checkbox" data-s="mic">
        <span>Beeps (countdown, start, end)</span><input type="checkbox" data-s="sfx">
      </div><div class="act-dim">A kept take is a 9:16 video in time with the board, the motion and performance reference for this shot.</div></div></div>`;
  document.body.appendChild(el);
  if (!PHONE) { const desk = $('div', 'act-desk'), ref = $('div', 'act-ref'), side = $('div', 'act-side');
    ref.innerHTML = `<canvas class="copy2" width="360" height="640"></canvas><div class="act-time"><div class="slot2 slot-x"></div><div class="head2"></div></div>
      <div class="act-dim">The board for this shot. The red part of the bar is what the cut uses: land the key moment there.</div>`;
    ref.querySelector('.slot2').style.cssText = 'position:absolute;top:0;bottom:0;background:#ff3b30'; ref.querySelector('.head2').style.cssText = 'position:absolute;top:-3px;bottom:-3px;width:2px;background:#fff';
    const top = el.querySelector('.act-top'); top.insertAdjacentHTML('afterbegin', '<h2>Act the shot</h2>'); top.appendChild(top.querySelector('[data-a=close]'));
    side.append(top, $('div', 'shots2'), el.querySelector('.act-dock'));
    desk.append(ref, el.querySelector('.act-vf'), side); el.prepend(desk); }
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

  const takeName = i => { const tk = list(), t = tk[i]; if (!t) return ''; return t.keptOff != null ? 'Kept' : String(i + 1 - (tk[0] && tk[0].keptOff != null ? 1 : 0)); };
  const confirmDel = x => { x.delAsk = (x.delAsk || 0) + 1; if (x.delAsk < 2) { drawTakes(); return false; } return true; };   // tap the bin twice: no pop-up dialog
  const drawTakes = () => { const tk = list(); q('.tlist').innerHTML = tk.map((t, i) => `<div class="act-row" style="margin:4px 0">
      <button class="act-shot${i === st.cur ? ' on' : ''}" data-take="${i}" style="flex:1"><b>${t.keptOff != null ? 'Kept' : '#' + takeName(i)}</b><span>${t.dur.toFixed(1)} s${t.ts ? ' · ' + new Date(t.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}<small>${t.keptOff != null ? 'the take in the cut' : t.kept ? 'kept' : (t.free ? 'free length' : 'one clip')}</small></span>${t.kept ? '<em>✓</em>' : ''}</button>
      ${t.keptOff != null ? '' : `<button class="act-ico" data-a="deltake" data-i="${i}" title="Delete this take" style="background:${t.delAsk ? '#ff3b30' : '#2a2a2d'}">${t.delAsk ? '?' : '🗑'}</button>`}</div>`).join(''); };
  const sheet = name => { for (const x of el.querySelectorAll('.act-sheet')) x.classList.toggle('show', x.dataset.sheet === name); };
  const ui = () => { const s = shot(), sc = window.SCENES[s.scene] || {}, L = s.f[1] - s.f[0], pre = Math.floor((CLIP - L) / 2), tk = list();
    q('.shots').innerHTML = SH.map((x, i) => `<button class="act-shot${i === st.idx ? ' on' : ''}" data-shot="${i}"><b>#${x.id}</b><span>${x.size_angle}<small>${x.purpose.replace(/^S\d+\s*/, '')} · ${((x.f[1] - x.f[0]) / 24).toFixed(1)} s</small></span>${kept[x.id] ? '<em>✓ kept</em>' : ''}</button>`).join('');
    q('.ttl').textContent = `#${s.id}`; q('.sub').textContent = s.size_angle + (kept[s.id] ? '  ✓' : '');
    q('.what').textContent = s.purpose.replace(/^S\d+\s*/, ''); q('.blocking').textContent = [sc.blocking && 'Blocking: ' + sc.blocking, sc.mood && 'Mood: ' + sc.mood].filter(Boolean).join(' · ');
    q('.slot').style.left = (pre / CLIP * 100) + '%'; q('.slot').style.width = (L / CLIP * 100) + '%';
    if (!PHONE) { q('.shots2').innerHTML = q('.shots').innerHTML; q('.slot2').style.left = (pre / CLIP * 100) + '%'; q('.slot2').style.width = (L / CLIP * 100) + '%'; const on = q('.shots2 .on'); if (on) on.scrollIntoView({ block: 'nearest' }); }
    q('.takes').innerHTML = tk.length > 1 && tk.length <= 6 ? tk.map((t, i) => `<button class="act-chip${i === st.cur ? ' on' : ''}${t.kept ? ' kept' : ''}" data-take="${i}">${takeName(i)}</button>`).join('') : '';
    q('.tk').textContent = tk.length; q('.tk2').textContent = `All takes (${tk.length})`; q('.gh').textContent = S.ghost > 0 ? 'Ghost on' : 'Ghost off'; q('[data-a=ghost]').classList.toggle('on', S.ghost > 0);
    const busy = st.phase === 'count' || st.phase === 'rec', has = st.phase === 'review' && tk[st.cur];
    q('.act-dock').classList.toggle('reviewing', !!has); if (has) drawCut();
    q('.act-ctrl .act-rec').classList.toggle('on', busy); q('.act-vf').classList.toggle('rec', st.phase === 'rec'); };
  // the cut (Tim, 2 Dec 2026: "select the cut i want"): the red window on the strip is the part of the take that is kept
  const curTake = () => list()[st.cur];
  const drawCut = () => { const t = curTake(); if (!t) return; t.len = Math.max(Math.min(0.5, t.dur), Math.min(t.dur, t.len)); t.a = Math.max(0, Math.min(t.dur - t.len, t.a));
    const w = q('.act-strip .win'); w.style.left = (t.a / t.dur * 100) + '%'; w.style.width = (t.len / t.dur * 100) + '%';
    q('.cutinfo').textContent = `${t.keptOff != null ? 'Kept take' : 'Take ' + takeName(st.cur)}: keeping ${t.len.toFixed(1)} s from ${t.a.toFixed(1)} s (of ${t.dur.toFixed(1)} s)`; };
  { const strip = q('.act-strip'); let drag = null;
    strip.addEventListener('pointerdown', e => { const t = curTake(); if (!t) return; const r = strip.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * t.dur, c = e.target.classList;
      let what = c.contains('l') ? 'l' : c.contains('r') ? 'r' : 'm'; if (!c.contains('win') && what === 'm') { t.a = x - t.len / 2; drawCut(); }
      drag = { what, x0: x, a0: t.a, len0: t.len, was: !takeV.paused }; strip.setPointerCapture(e.pointerId); takeV.pause(); e.preventDefault(); });
    strip.addEventListener('pointermove', e => { const t = curTake(); if (!drag || !t) return; const r = strip.getBoundingClientRect(), d = (e.clientX - r.left) / r.width * t.dur - drag.x0;
      if (drag.what === 'm') t.a = drag.a0 + d;
      if (drag.what === 'l') { const end = drag.a0 + drag.len0; t.a = Math.max(0, Math.min(end - 0.5, drag.a0 + d)); t.len = end - t.a; }
      if (drag.what === 'r') t.len = Math.max(0.5, drag.len0 + d);
      drawCut(); takeV.currentTime = drag.what === 'r' ? t.a + t.len - 0.03 : t.a; });
    const up = () => { if (!drag) return; const was = drag.was; drag = null; const t = curTake(); if (t && st.phase === 'review') { takeV.currentTime = t.a; if (was) takeV.play().catch(() => {}); } };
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
  const review = i => { const t = list()[i]; if (!t) { st.phase = 'idle'; st.cur = -1; showLive(true); return ui(); } st.cur = i; st.phase = 'review'; if (/^No takes yet/.test(q('.msg').textContent)) msg(''); takeV.src = t.url; takeV.currentTime = 0; takeV.play().catch(() => {}); showLive(false); ui(); };
  const setShot = i => { if (st.phase === 'count' || st.phase === 'rec') stopRec(true); st.idx = (i + SH.length) % SH.length; st.phase = 'idle'; st.cur = -1; st.t0 = performance.now(); showLive(true);
    const tk = list(); if (tk.length) review(tk.length - 1); else ui(); loadKept(shot().id); };
  // a shot's kept take comes back as a take after a reload (Tim, 2 Dec 2026: "the shot said kept but i cant preview it again"):
  // from this browser, or from the project through the board helper
  const durOf = url => new Promise(res => { const v = document.createElement('video'); v.muted = true; v.preload = 'metadata'; v.src = url;
    v.onloadedmetadata = () => { if (isFinite(v.duration)) return res(v.duration); v.currentTime = 1e6; v.ontimeupdate = () => { v.ontimeupdate = null; res(v.duration); }; };
    v.onerror = () => res(0); setTimeout(() => res(0), 5000); });
  const keptBlob = async id => { try { const d = await idb(); const b = await new Promise(r => { const g = d.transaction('takes').objectStore('takes').get(KEY + ':' + id); g.onsuccess = () => r(g.result); g.onerror = () => r(null); }); if (b) return b; } catch (e) {}
    const k = kept[id], file = k && typeof k === 'object' ? k.file : k; if (window.__srvUp && /^render\//.test(file || '')) { try { const r = await fetch(`${window.__SRV}/${file}`); if (r.ok) return r.blob(); } catch (e) {} } return null; };
  // every take is kept in this browser (Tim, 2 Dec 2026: "i cant review other alternative takes?"): the last 10 per shot
  const MAXT = 10;
  async function saveAlt(id, t) { try { const d = await idb(), os = d.transaction('alts', 'readwrite').objectStore('alts');
      os.put({ blob: t.blob, dur: t.dur, free: t.free, audio: t.audio, ts: t.ts }, `${KEY}:${id}:${t.ts}`);
      const keys = await new Promise(r => { const q2 = d.transaction('alts').objectStore('alts').getAllKeys(); q2.onsuccess = () => r(q2.result); q2.onerror = () => r([]); });
      const mine = keys.filter(k => String(k).startsWith(`${KEY}:${id}:`)).sort(); if (mine.length > MAXT) { const w = d.transaction('alts', 'readwrite').objectStore('alts'); mine.slice(0, mine.length - MAXT).forEach(k => w.delete(k)); } } catch (e) { console.warn('take not saved', e); } }
  async function delAlt(id, t) { try { const d = await idb(); d.transaction('alts', 'readwrite').objectStore('alts').delete(`${KEY}:${id}:${t.ts}`); } catch (e) {} }
  async function loadAlts(id) { try { const d = await idb(); return await new Promise(r => { const out = [], c = d.transaction('alts').objectStore('alts').openCursor();
      c.onsuccess = () => { const cur = c.result; if (!cur) return r(out); if (String(cur.key).startsWith(`${KEY}:${id}:`)) out.push(cur.value); cur.continue(); }; c.onerror = () => r(out); }); } catch (e) { return []; } }
  st.loaded = {};
  async function loadKept(id) { if (st.loaded[id]) return; st.loaded[id] = true; const have = st.takes[id] = st.takes[id] || [];
    const alts = (await loadAlts(id)).filter(a => !have.some(t => t.ts === a.ts)).sort((x, y) => x.ts - y.ts)
      .map(a => ({ blob: a.blob, url: URL.createObjectURL(a.blob), kept: false, dur: a.dur, a: 0, len: Math.min(a.dur, CLIP / 24), free: a.free, audio: a.audio, ts: a.ts }));
    have.splice(0, 0, ...alts);
    const k = kept[id]; if (!k || have.some(t => t.keptOff != null)) { if (alts.length && st.open && shot().id === id && st.phase === 'idle') review(have.length - 1); return; }
    const blob = await keptBlob(id); if (!blob) { if (alts.length && st.open && shot().id === id && st.phase === 'idle') review(have.length - 1); if (shot().id === id) msg('This shot has a kept take, but its video is not in this browser' + (window.__srvUp ? '' : ' (start the board helper to load it from the project)') + '.'); return; }
    const url = URL.createObjectURL(blob), dur = Math.max(0.5, await durOf(url)), L = SH.find(x => x.id === id), off = typeof k === 'object' && k.off != null ? k.off : Math.floor((CLIP - (L.f[1] - L.f[0])) / 2) / 24;
    have.unshift({ blob, url, kept: true, dur, a: 0, len: dur, free: false, audio: false, keptOff: off });
    if (st.open && shot().id === id && st.phase === 'idle') { review(0); msg('Your kept take. Replay it, re-cut it, or record a new one.'); } }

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

  const startRec = () => { if (!st.stream) return msg('The camera is not on.'); msg(''); beep(440, 0.01, 0, 0.0001); st.left = S.free ? 1 : S.burst; beginCount(); };
  const beginCount = () => { lastSec = 0; went = false; st.phase = 'count'; st.t0 = performance.now() + S.count * 1000; showLive(true); ui(); };
  const beginRec = now => { const out = live.captureStream(30); if (S.mic) st.stream.getAudioTracks().forEach(t => out.addTrack(t));
    const chunks = [], began = performance.now(), r = new MediaRecorder(out, { mimeType: mime, videoBitsPerSecond: PHONE ? 5e6 : 8e6 }); st.rec = r; r.ondataavailable = e => e.data.size && chunks.push(e.data);
    r.onstop = () => { if (r.drop) return; const blob = new Blob(chunks, { type: mime.split(';')[0] }), tk = list(); const dur = Math.max(0.5, (performance.now() - began) / 1000); const take = { blob, url: URL.createObjectURL(blob), kept: false, dur, a: 0, len: Math.min(dur, CLIP / 24), free: !!S.free, audio: !!S.mic, ts: Date.now() }; tk.push(take); saveAlt(shot().id, take); if (window.__cloud) window.__cloud.saveFile({ kind: 'act', shot: shot().id, blob, dur, meta: { audio: !!S.mic, free: !!S.free, mime } });
      beep(880, 0.1); beep(880, 0.1, 0.16); st.left--; if (st.left > 0 && st.open) beginCount(); else { review(list().length - 1); msg(''); } };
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
    if (!(window.__phoneLinked && window.__phoneLinked())) {   // not linked: share sheet (Save Video, AirDrop) where the phone has one, otherwise a download
      const f = new File([blob], `${name}.${e}`, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: name }); return `this phone (${name}.${e})`; } catch (x) { if (x.name === 'AbortError') throw new Error('not saved (share closed)'); } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${name}.${e}`; a.click(); return `this phone as ${name}.${e}`; }
    msg(`Sending to the computer (${(blob.size / 1e6).toFixed(1)} MB)...`);
    const reply = new Promise((res, rej) => { window.__actReply = res; setTimeout(() => rej(new Error('the computer did not answer')), 120000); });
    window.__phoneSend({ t: 'act', id, name, ext: e, off, buf: await blob.arrayBuffer() }); const m = await reply; window.__actReply = null;
    if (!m.ok) throw new Error('the computer could not save it'); return 'your computer: ' + m.where; };
  async function keep(andNext) { const tk = list(), t = tk[st.cur]; if (!t || st.saving) return; const name = fileBase(t.keptOff != null ? 'k' : st.cur + 1); let where = '', blob = t.blob;
    if (t.a > 0.05 || t.len < t.dur - 0.1) { st.saving = true; msg(`Saving your cut (${t.len.toFixed(1)} s)...`); try { blob = await cutBlob(t); } catch (e) { st.saving = false; return msg('Could not save the cut: ' + e.message); } st.saving = false; }
    const off = t.keptOff != null ? Math.max(0, t.keptOff - t.a) : offsetOf(t, shot()); st.saving = true; msg('Saving...');
    try { where = PHONE ? await toComputer(shot().id, name, blob, off) : await deliver(shot().id, name, blob, off); } catch (e) { st.saving = false; return msg('Could not save: ' + e.message); } st.saving = false;
    tk.forEach(x => { x.kept = false; }); t.kept = true; keptNow = true; if (PHONE) { kept[shot().id] = { file: name, off }; saveKept(); }
    msg(`Kept take ${st.cur + 1} for shot ${shot().id}: saved to <b>${where}</b>.`);
    if (andNext) { const n = SH.findIndex((x, i) => i > st.idx && !kept[x.id]); setShot(n < 0 ? st.idx + 1 : n); } else ui(); }

  el.addEventListener('click', e => { const t = e.target.closest('[data-shot],[data-take],[data-a],.act-sheet') || e.target;
    if (t.classList.contains('act-sheet')) { if (e.target === t) sheet(null); return; }
    if (t.dataset.shot != null) { sheet(null); return setShot(+t.dataset.shot); } if (t.dataset.take != null) { sheet(null); return review(+t.dataset.take); }
    const a = t.dataset.a; if (a === 'close') close(); if (a === 'rec') toggleRec(); if (a === 'keep') keep(false); if (a === 'next') keep(true);
    if (a === 'pp') togglePlay();
    if (!a && st.phase === 'review' && e.target.closest('.act-vf') && !e.target.closest('.act-top, .act-pip')) togglePlay();   // tap the picture
    if (a === 'shots') { ui(); sheet('shots'); } if (a === 'opts') sheet('opts'); if (a === 'brief') t.classList.toggle('open');
    if (a === 'takes') { const tk = list(); if (!tk.length) msg('No takes yet for this shot: tap the red button.'); else { drawTakes(); sheet('takes'); } }
    if (a === 'deltake') { const i = +t.dataset.i, tk = list(), x = tk[i]; if (x && x.keptOff == null && confirmDel(x)) { delAlt(shot().id, x); URL.revokeObjectURL(x.url); tk.splice(i, 1); if (st.cur >= tk.length) st.cur = tk.length - 1; drawTakes(); if (!tk.length) { sheet(null); review(-1); } else if (st.phase === 'review') review(Math.max(0, st.cur)); } }
    if (a === 'ghost') { S.ghost = S.ghost > 0 ? 0 : (S.lastGhost || 0.3); if (S.ghost) S.lastGhost = S.ghost; saveS(); const r = el.querySelector('[data-s=ghost]'); if (r) r.value = S.ghost; ui(); }
    if (a === 'flip') { if (PHONE) S.facing = S.facing === 'user' ? 'environment' : 'user'; else { const c = st.cams || [], i = c.findIndex(d => d.deviceId === S.camId); S.camId = c.length ? c[(i + 1) % c.length].deviceId : ''; } saveS(); startCam(); }
    const ct = curTake(); if (ct && a === 'fit') { ct.len = Math.min(ct.dur, CLIP / 24); drawCut(); } if (ct && a === 'all') { ct.a = 0; ct.len = ct.dur; drawCut(); } });
  // play / pause the take being reviewed (Tim, 2 Dec 2026: "i cant pause when i preview the takes"); the board follows the take's frame
  const togglePlay = () => { if (st.phase !== 'review') return; const t = curTake(); if (takeV.paused) { if (t && (takeV.currentTime >= t.a + t.len - 0.03 || takeV.currentTime < t.a - 0.05)) takeV.currentTime = t.a; takeV.play().catch(() => {}); } else takeV.pause(); };
  const toggleRec = () => { if (st.phase === 'rec' && S.free) stopRec(false); else if (st.phase === 'count' || st.phase === 'rec') stopRec(true); else startRec(); };
  addEventListener('keydown', e => { if (!st.open) return; const t = e.composedPath()[0]; if (t && /INPUT|SELECT|TEXTAREA/.test(t.tagName) && e.key !== 'Escape') return;
    const k = e.key; let used = true;
    if (k === ' ' && st.phase === 'review') { togglePlay(); e.preventDefault(); e.stopPropagation(); return; }
    if (k === 'Escape') { if (el.querySelector('.act-sheet.show')) sheet(null); else close(); } else if (k === 'r' || k === 'R') toggleRec(); else if (k === 'Enter') keep(e.shiftKey); else if (k === 'ArrowRight') setShot(st.idx + 1); else if (k === 'ArrowLeft') setShot(st.idx - 1); else used = false;
    if (used) { e.preventDefault(); e.stopPropagation(); } }, true);

  const tick = now => { if (!st.open) return; let n = 0;
    if (st.phase === 'count') { if (now >= st.t0) beginRec(now); else { const sec = Math.ceil((st.t0 - now) / 1000); countEl.style.display = 'flex'; countEl.textContent = sec; if (sec !== lastSec) { lastSec = sec; beep(660, 0.09); }
        if (!went && st.t0 - now <= 220) { went = true; beep(1320, 0.16); } } }
    if (st.phase !== 'count') countEl.style.display = 'none';
    let k = 0;
    if (st.phase === 'rec') { k = n = Math.floor((now - st.t0) / 1000 * 24); if (S.free) { n = k % CLIP; if (k >= 60 * 24) stopRec(false); } else if (n >= CLIP) { n = CLIP - 1; stopRec(false); } }
    else if (st.phase === 'review') { const t = curTake(); if (t) { const c = takeV.currentTime; if (!takeV.paused || takeV.ended) { if (takeV.ended || c >= t.a + t.len - 0.02 || c < t.a - 0.1) { takeV.currentTime = t.a; takeV.play().catch(() => {}); } }
        const pre = Math.floor((CLIP - (shot().f[1] - shot().f[0])) / 2);
        n = Math.max(0, Math.min(CLIP - 1, t.keptOff != null ? Math.floor(pre + (takeV.currentTime - t.keptOff) * 24) : Math.floor((takeV.currentTime - t.a) * 24))); q('.act-strip .ph').style.left = (takeV.currentTime / t.dur * 100) + '%'; } }
    else if (st.phase === 'idle') n = Math.floor((now - st.t0) / 1000 * 24) % CLIP;
    window.__clipFrame(shot().id, n, false);   // the board frame for this moment, then copies of it (same task, so the picture is still there)
    cctx.drawImage(board, 0, 0, copy.width, copy.height); gctx.clearRect(0, 0, ghost.width, ghost.height); gctx.drawImage(board, 0, 0, ghost.width, ghost.height); ghost.style.opacity = S.ghost;
    q('.head').style.left = (n / CLIP * 100) + '%';
    if (!PHONE) { const c2 = q('.copy2'); c2.getContext('2d').drawImage(board, 0, 0, c2.width, c2.height); q('.head2').style.left = (n / CLIP * 100) + '%'; }
    if (cam.videoWidth) { const vw = cam.videoWidth, vh = cam.videoHeight, cw = Math.min(vw, vh * W / H), ch = cw * H / W;   // centre crop to 9:16
      lctx.save(); if (S.mirror && st.front !== false) { lctx.translate(W, 0); lctx.scale(-1, 1); } lctx.drawImage(cam, (vw - cw) / 2, (vh - ch) / 2, cw, ch, 0, 0, W, H); lctx.restore(); }
    badge.classList.toggle('rec', st.phase === 'rec'); q('.act-vf').classList.toggle('rec', st.phase === 'rec');
    const rv = st.phase === 'review', pz = rv && takeV.paused; q('.act-vf').classList.toggle('paused', pz); q('.act-vf').classList.toggle('reviewing', rv);
    const ppb = q('.pp'); if (ppb) { const want = pz ? '▶ Play' : '❚❚ Pause'; if (ppb.textContent !== want) ppb.textContent = want; }
    badge.textContent = st.phase === 'rec' && S.free ? `${(k / 24).toFixed(1)} s` : st.phase === 'rec' ? `${(n / 24).toFixed(1)} / 4.0 s${S.burst > 1 ? `  ·  ${S.burst - st.left + 1} of ${S.burst}` : ''}` : st.phase === 'review' ? (curTake() && curTake().keptOff != null ? 'Kept take' : `Take ${takeName(st.cur)}`) : st.phase === 'count' ? 'Get ready' : 'Rehearsing';
    st.raf = requestAnimationFrame(tick); };

  const open = async () => { if (!mime) return alert('This browser cannot record video. Use Chrome.'); window.__stopPlay && window.__stopPlay(); window.__actOpen = st.open = true; el.classList.add('show');
    const id = window.__th ? window.__th.active : window.__shotAt(window.__frameNow ? window.__frameNow() : 0).id; st.idx = Math.max(0, SH.findIndex(s => s.id === id));
    sheet(null); msg(PHONE ? 'Rehearse with the board (top right), then tap the red button.' : 'Rehearse with the board on the left, then press R or the red button.'); setShot(st.idx); await startCam(); st.raf = requestAnimationFrame(tick); };
  const close = () => { if (PHONE && window.__actFromHome && window.__phoneHome) { window.__actFromHome = false; setTimeout(window.__phoneHome, 0); }
    if (st.phase === 'count' || st.phase === 'rec') stopRec(true); window.__actOpen = st.open = false; el.classList.remove('show'); cancelAnimationFrame(st.raf); takeV.pause(); stopCam();
    if (keptNow && viewSel && [...viewSel.options].some(o => o.value === 'takes')) { keptNow = false; viewSel.value = 'takes'; viewSel.dispatchEvent(new Event('change')); }   // back on the board: your takes are cut in
    window.__seek && window.__seek(shot().f[0]); };
  // ---------- "my takes" view (Tim, 2 Dec 2026): kept takes are stored in this browser and cut into the board's timeline on their shots ----------
  const viewSel = document.getElementById('recmode'), vids = {}; let frameWrap = null, tag = null, keptNow = false;
  const idb = () => new Promise((res, rej) => { const r = indexedDB.open('previz-act', 2); r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('takes')) d.createObjectStore('takes'); if (!d.objectStoreNames.contains('alts')) d.createObjectStore('alts'); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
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

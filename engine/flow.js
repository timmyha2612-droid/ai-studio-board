// Motion-velocity meter (Tim, 30 Nov): the exit velocity of a shot should match the entry velocity of the next.
// Motion velocity = what the viewer sees move: camera move plus subject action, measured exactly in the 3D scene.
// A grid of rays hits the scene at frame f; each hit point rides with its object to frame f+1 and is projected again.
// Screen speed is in % of frame height per second, weighted to the centre of frame where the focus point sits.
// Direction is the mean screen motion in degrees (0 = right, 90 = up). Run window.__flow() in the page.
window.__flow = (opts = {}) => {
  const T = window.__THREE, cam = window.__cam, scene = window.__scene, SH = window.SHOTS, FPS = 24;
  const NX = opts.nx || 12, NY = opts.ny || 21, EDGE = opts.edge || 3, TOL = opts.tol || 1.8, FLOOR = opts.floor || 3;
  const rc = new T.Raycaster(), v = new T.Vector3();
  const terrain = window.__terrain, tY = window.__terrainY;
  const dune = ray => { const p = new T.Vector3(); for (let d = 0.01, st = 0.01; d < 60; d += st, st *= 1.04) { ray.at(d, p); if (p.y <= tY(p.x, p.z)) return p.clone(); } return null; };
  let meshes = [];
  const sample = f => {
    window.__seek(f); scene.updateMatrixWorld(true); cam.updateMatrixWorld(true);
    meshes = []; scene.traverseVisible(o => { if (o.isMesh && o !== terrain) meshes.push(o); });
    const hits = [];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const x = -1 + (2 * i + 1) / NX, y = -1 + (2 * j + 1) / NY;
      rc.setFromCamera(new T.Vector2(x, y), cam);
      let h = rc.intersectObjects(meshes, false)[0];
      const g = terrain && terrain.parent.visible ? dune(rc.ray) : null;   // dunes: analytic ray march, much faster than 97k triangles
      if (g && (!h || g.distanceTo(rc.ray.origin) < h.distance)) h = { object: terrain, point: g };
      if (h) hits.push({ x, y, obj: h.object, local: h.object.worldToLocal(h.point.clone()) });
    }
    return hits;
  };
  const speed = f => {  // motion from f to f+1
    const hs = sample(f); window.__seek(f + 1); scene.updateMatrixWorld(true); cam.updateMatrixWorld(true);
    let sw = 0, sm = 0, sx = 0, sy = 0;
    for (const h of hs) {
      v.copy(h.local); h.obj.localToWorld(v); v.project(cam);
      const dx = (v.x - h.x) * 9 / 16, dy = v.y - h.y;        // in frame-height units (NDC height is 2)
      if (Math.hypot(dx, dy) > 0.5 || v.z > 1) continue;      // a point that wrapped around or went behind the camera, not motion
      const w = Math.exp(-(h.x * h.x + h.y * h.y) / 0.5);    // focus weight: centre counts most
      sw += w; sm += w * Math.hypot(dx, dy); sx += w * dx; sy += w * dy;
    }
    if (!sw) return [0, 0];
    return [sm / sw / 2 * 100 * FPS, Math.atan2(sy, sx) * 180 / Math.PI];
  };
  const avg = (c, k) => c.reduce((a, x) => a + x[k], 0) / c.length;
  const shots = SH.map(s => {
    const curve = []; for (let f = s.f[0]; f < s.f[1] - 1; f++) curve.push(speed(f));
    if (!curve.length) curve.push([0, 0]);
    const ent = curve.slice(0, EDGE), ext = curve.slice(-EDGE);
    return { id: s.id, f: s.f, move: s.move, entry: +avg(ent, 0).toFixed(1), exit: +avg(ext, 0).toFixed(1),
      entry_dir: Math.round(avg(ent, 1)), exit_dir: Math.round(avg(ext, 1)), peak: +Math.max(...curve.map(c => c[0])).toFixed(1),
      curve: curve.map(c => +c[0].toFixed(1)) };
  });
  const cuts = shots.slice(1).map((B, i) => { const A = shots[i];
    const lo = Math.max(Math.min(A.exit, B.entry), FLOOR), hi = Math.max(Math.max(A.exit, B.entry), FLOOR), r = hi / lo;
    return { cut: A.id + '>' + B.id, frame: B.f[0], exit: A.exit, entry: B.entry, ratio: +r.toFixed(2), B_len: B.f[1] - B.f[0],
      turn: Math.round(Math.abs(((B.entry_dir - A.exit_dir) % 360 + 540) % 360 - 180)),
      verdict: r <= TOL ? 'match' : (B.entry > A.exit ? 'speeds up' : 'slows down') }; });
  window.__seek(0);
  return { units: '% of frame height per second', tol: TOL, floor: FLOOR, shots, cuts };
};

// Solver: scale each move to its PACE, then set ein/eout so velocity carries across every non-hard cut.
// Runs in the background (yields between shots); poll window.__solveState.
window.__solve = async (passes = 2) => {
  const ALL = window.__ALL_SH || (window.__ALL_SH = window.SHOTS.slice()), st = window.__solveState = { pass: 0, shot: '', done: false, log: [] };
  const meanOf = async s => { window.SHOTS = [s]; const r = window.__flow({ nx: 8, ny: 14, edge: 2 }); window.SHOTS = ALL; await new Promise(z => setTimeout(z, 0));
    const c = r.shots[0].curve.filter(x => x > 0); return { mean: c.length ? c.reduce((a, b) => a + b) / c.length : 0, entry: r.shots[0].entry, exit: r.shots[0].exit }; };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  try {
    ALL.forEach(s => { s.ein = 1; s.eout = 1; s.k = s.k ?? 1; });  // warm start from FLOW k
    for (let p = 0; p < passes; p++) {
      st.pass = p + 1;
      for (const s of ALL) { st.shot = s.id; const m = await meanOf(s); s.m = m.mean;
        const tgt = window.PACE[s.id]; if (tgt && m.mean > 0.5 && !s.fixk) s.k = clamp(s.k * tgt / m.mean, 0.03, 3); }   // fixk: a long single move keeps its exact path
    }
    for (const s of ALL) { st.shot = 'final ' + s.id; s.m = (await meanOf(s)).mean; }
    ALL.forEach((B, i) => { if (!i) { B.ein = 1; return; } const A = ALL[i - 1], hard = window.HARD.includes(A.id + '>' + B.id);
      if (hard) { A.eout = 0.6; B.ein = 1; return; }
      const v = Math.sqrt(Math.max(A.m, 0.5) * Math.max(B.m, 0.5)); A.eout = clamp(v / Math.max(A.m, 0.5), 0.5, 2.5); B.ein = clamp(v / Math.max(B.m, 0.5), 0.5, 2.5); });
    ALL[ALL.length - 1].eout = 0.5;   // never still-move-still (Tim, 30 Nov): no shot starts or ends at rest
    st.done = true;
  } catch (e) { st.err = String(e); }
  window.SHOTS = ALL; window.__seek(0);
};

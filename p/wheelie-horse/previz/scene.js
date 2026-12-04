// Wheelie Horse: the road, the rider, the bike and the horse as stand-in shapes.
// build(ctx) puts the set into ctx.G.road and returns stage(s, t, f); every pose is a pure function of f.
export function build({ THREE, G }) {
const sc = G.road;
const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .85 }, o));
const box = (w, h, d, m) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.castShadow = g.receiveShadow = true; return g; };
const cyl = (r, h, m, s = 20) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, s), m); g.castShadow = g.receiveShadow = true; return g; };
sc.add(new THREE.HemisphereLight(0xfff0d8, 0x6a5a40, 0.9));
// ground and road
const ground = box(400, 0.02, 120, M(0xb9a070)); ground.position.y = -0.02; sc.add(ground);
const road = box(400, 0.02, 7, M(0x4a4a4c)); road.position.y = -0.005; sc.add(road);
const dashes = []; for (let i = 0; i < 24; i++) { const d = box(1.6, 0.012, 0.14, M(0xe8e2d0)); d.position.y = 0.012; sc.add(d); dashes.push(d); }
const posts = []; for (let i = 0; i < 20; i++) { const p = box(0.12, 1.1, 0.12, M(0x6b5338)); p.position.set(0, 0.55, -5.2); sc.add(p); posts.push(p); }
const hills = []; for (let i = 0; i < 6; i++) { const h = box(30, 6 + 3 * (i % 3), 6, M(0x9c8a66)); h.position.set(0, 2, -55); sc.add(h); hills.push(h); }
// everything that travels sits in "trav"; it stays at x = 0 until shot 5
const trav = new THREE.Group(); trav.name = 'Rider'; sc.add(trav);
// the bike: pivots on the rear axle
const bike = new THREE.Group(); bike.position.set(-0.72, 0.33, 0); trav.add(bike);
const tyre = M(0x151515), frame = M(0xb3271f, { roughness: .4 });
const wheel = () => { const w = cyl(0.33, 0.14, tyre, 24); w.rotation.x = Math.PI / 2; return w; };
const wR = wheel(); bike.add(wR);
const wF = wheel(); wF.position.set(1.44, 0, 0); bike.add(wF);
const tank = box(0.95, 0.34, 0.3, frame); tank.position.set(0.72, 0.52, 0); bike.add(tank);
const seat = box(0.6, 0.1, 0.28, M(0x222222)); seat.position.set(0.35, 0.72, 0); bike.add(seat);
const fork = box(0.07, 0.75, 0.07, M(0x888c90, { metalness: .5 })); fork.position.set(1.3, 0.38, 0); fork.rotation.z = -0.35; bike.add(fork);
const bars = box(0.06, 0.06, 0.62, M(0x222222)); bars.position.set(1.12, 0.86, 0); bike.add(bars);
// the horse: pivots on the hind hooves
const horse = new THREE.Group(); horse.position.set(-0.75, 0, 0); trav.add(horse);
const coat = M(0x5a3a22), dark = M(0x2a1a10);
const barrel = box(1.7, 0.6, 0.52, coat); barrel.position.set(0.85, 1.3, 0); horse.add(barrel);
const neck = box(0.34, 0.95, 0.3, coat); neck.position.set(1.72, 1.85, 0); neck.rotation.z = -0.5; horse.add(neck);
const hhead = box(0.62, 0.28, 0.26, coat); hhead.position.set(2.08, 2.28, 0); hhead.rotation.z = -0.35; horse.add(hhead);
const mane = box(0.1, 0.8, 0.08, dark); mane.position.set(1.56, 1.95, 0); mane.rotation.z = -0.5; horse.add(mane);
const tail = box(0.1, 0.8, 0.1, dark); tail.position.set(-0.08, 1.15, 0); tail.rotation.z = 0.35; horse.add(tail);
const leg = (x, z) => { const g = new THREE.Group(); g.position.set(x, 1.05, z); const l = box(0.14, 1.05, 0.14, coat); l.position.y = -0.525; g.add(l); horse.add(g); return g; };
const hl = leg(0.1, 0.17), hr = leg(0.1, -0.17), fl = leg(1.55, 0.17), fr = leg(1.55, -0.17);
// the rider: sits on whatever he is riding
const rider = new THREE.Group(); trav.add(rider);
const torso = box(0.36, 0.62, 0.4, M(0x2f4a6b)); torso.position.y = 0.36; rider.add(torso);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), M(0x1c1c1c)); head.position.y = 0.82; head.castShadow = true; rider.add(head);
const visor = box(0.06, 0.07, 0.18, M(0x9fc4d8, { roughness: .2 })); visor.position.set(0.12, 0.83, 0); rider.add(visor);
const arm = z => { const g = new THREE.Group(); g.position.set(0.1, 0.55, z); const a = box(0.52, 0.09, 0.09, M(0x2f4a6b)); a.position.x = 0.26; g.add(a); rider.add(g); return g; };
const aL = arm(0.22), aR = arm(-0.22);
const thigh = z => { const a = box(0.5, 0.13, 0.13, M(0x23232a)); a.position.set(0.18, 0.02, z); a.rotation.z = -0.25; rider.add(a); return a; };
thigh(0.2); thigh(-0.2);
// dust
const dust = []; for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: 0xe6d6b0, transparent: true, opacity: .4 })); sc.add(s); dust.push(s); }

const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
const wrap = (x, span) => ((x % span) + span) % span - span / 2;
const SPEED = 9, T5 = 7;                      // road speed in m/s; shot 5 starts at 7 s

function pose(t) {
  // the road runs under him until shot 5; then the world stops and he rides away
  const off = SPEED * Math.min(t, T5);
  const away = t > T5 ? (t - T5) * 8.5 : 0;
  dashes.forEach((d, i) => d.position.x = wrap(i * 6 - off, 144));
  posts.forEach((p, i) => p.position.x = wrap(i * 7 - off, 140));
  hills.forEach((h, i) => h.position.x = wrap(i * 40 - off * 0.25, 240));
  trav.position.x = away;
  // the lift: wheel up from 2.0 s, top by 3.3 s, held with a wobble, down from 4.9 s
  const up = ease((t - 2.0) / 1.3), down = ease((t - 4.9) / 0.55);
  const wob = Math.sin(t * 7) * 0.035 * up * (1 - down);
  const pitch = (0.82 * up + wob) * (1 - down);
  // the change, at the top: 3.9 to 4.4 s
  const m = ease((t - 3.9) / 0.5);
  // a hard swap on one frame, at the point where the two silhouettes match best (the seat eases across it)
  bike.visible = t < 4.15; horse.visible = !bike.visible;
  bike.rotation.z = pitch; horse.rotation.z = pitch * 0.95;
  wR.rotation.y = wF.rotation.y = -off * 3;
  // horse legs: forelegs tucked while rearing, then a gallop
  const gal = ease((t - 5.4) / 0.4), ph = t * 13;
  fl.rotation.z = lerp(1.1 * (1 - down), Math.sin(ph) * 0.7, gal);
  fr.rotation.z = lerp(0.8 * (1 - down), Math.sin(ph + 0.6) * 0.7, gal);
  hl.rotation.z = lerp(-pitch * 0.9, Math.sin(ph + Math.PI) * 0.6, gal);
  hr.rotation.z = lerp(-pitch * 0.9, Math.sin(ph + Math.PI + 0.6) * 0.6, gal);
  horse.position.y = gal * Math.abs(Math.sin(ph)) * 0.12;
  tail.rotation.z = 0.35 + Math.sin(t * 9) * 0.25 * m;
  neck.rotation.z = -0.5 + Math.sin(ph) * 0.08 * gal;
  // the rider: seat rises as the bike becomes a horse; he leans with the lift, is thrown forward on landing
  const seatX = lerp(-0.32, 0.05, m), seatY = lerp(1.08, 1.62, m);
  const c = Math.cos(pitch), s = Math.sin(pitch), px = seatX + 0.72, py = seatY - lerp(0.33, 0, m);
  rider.position.set(lerp(-0.72, -0.75, m) + px * c - py * s, lerp(0.33, 0, m) + px * s + py * c + horse.position.y * m, 0);
  const jolt = Math.sin(ease((t - 5.3) / 0.5) * Math.PI) * 0.18;   // a small settle, not a stumble
  rider.rotation.z = pitch * 0.55 - jolt * 0.6 - 0.32 * gal;      // low over the neck in the gallop
  head.rotation.y = 0;                                                                // eyes stay on the road ahead
  head.position.y = 0.82 + Math.sin(t * 2.2) * 0.008;
  aL.rotation.z = aR.rotation.z = lerp(-0.25, -0.75, m) - jolt * 0.4;
  // dust behind the back wheel / hooves
  dust.forEach((d, i) => { const k = ((t * 1.3 + i / dust.length) % 1); d.position.set(away - 1.1 - k * (t > T5 ? 2 : 6), 0.15 + k * 0.9, Math.sin(i * 2.1) * 0.5); d.material.opacity = 0.4 * (1 - k); d.scale.setScalar(0.6 + k * 2.2); });
}
return (s, t, f) => pose(f / 24);
}

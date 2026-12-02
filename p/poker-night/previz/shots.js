// Poker Night (ai-studio example). Units are metres, Y up; the table centre is the origin.
// Frames are timeline frames at 24 fps (0 to 468 = 19.5 s). Camera keys: [offset 0..1, position, target, lens mm],
// vertical 9:16 frame, 36 mm sensor on the tall side. Shot ids are numbers (Theatre sheets are "Shot 01" ...).
window.PROJECT = { key: "poker-night", title: "Poker Night", phoneUrl: "https://timmyha2612-droid.github.io/ai-studio-board/p/poker-night/previz/index.html", sub: "19.5 s at 24 fps, 9:16. Grey-box previz: camera, blocking and story only. The Jester, cards at his chest, shoves all in; the King shows four Kings; the Jester flicks his cards and four jokers land; he rakes it all back." };
window.SCENES = {
  room: { place: "INT. BACK ROOM, early 1900s", time: "Night", mood: "tense, smoky, still",
          blocking: "Jester near the camera at the bottom; King across at the top below the lamp; Queen frame left; Jack frame right; all seated, the pot in the centre",
          light: "one low cone-shaded tungsten pendant over the table, green bounce off the felt, walls lost in black, flat haze under the shade",
          color: "#1f5a3f", bg: 0x101214, fog: [0x101214, 4, 9], key: { color: 0xffc27a, intensity: 0.6, pos: [0.3, 3, 0.2] }, amb: 0.5 },
};
const F = [0, 36, 72, 108, 144, 204, 240, 276, 312, 348, 408, 468];
const S = n => [F[n - 1], F[n]];
window.SHOTS = [
  { id: "1", f: S(1), scene: "room", purpose: "S010 Hook: the Jester shoves all in, eyes on the King, cards at his chest", size_angle: "MS, low over the felt", move: "locked", pov: "OTS of the King", composition: "Jester centred, chip stacks in the lower third, lamp pool above",
    cam: [[0, [-0.34, 1.22, -1.4], [0, 1.0, 0.78], 58], [1, [-0.34, 1.22, -1.4], [0, 1.0, 0.78], 58]], act: {} },
  { id: "2", f: S(2), scene: "room", purpose: "S020 The King exhales cigar smoke, staring the Jester down", size_angle: "MCU, long lens", move: "locked", pov: "OTS of the Jester", composition: "King centred, the Jester's hood a soft dark shoulder in the foreground",
    cam: [[0, [0.24, 1.4, 1.45], [0, 1.33, -0.92], 102], [1, [0.24, 1.4, 1.45], [0, 1.33, -0.92], 102]], act: {} },
  { id: "3", f: S(3), scene: "room", purpose: "S030 The Queen's eyes slide from the pot to the Jester", size_angle: "MCU, long lens", move: "locked", pov: "objective", composition: "Queen centred, soft table edge in the foreground",
    cam: [[0, [0.9, 1.25, 0.75], [-0.9, 1.33, 0], 102], [1, [0.9, 1.25, 0.75], [-0.9, 1.33, 0], 102]], act: {} },
  { id: "4", f: S(4), scene: "room", purpose: "S040 The Jack swallows and glances at the King", size_angle: "MCU, long lens", move: "locked", pov: "objective", composition: "Jack centred, soft table edge in the foreground",
    cam: [[0, [-0.9, 1.25, 0.75], [0.9, 1.33, 0], 102], [1, [-0.9, 1.25, 0.75], [0.9, 1.33, 0], 102]], act: {} },
  { id: "5", f: S(5), scene: "room", purpose: "S050 The only push-in: the Jester, dead still, blinks once", size_angle: "MS to MCU", move: "slow push in", pov: "OTS of the King", composition: "Jester centred, the frame tightening",
    cam: [[0, [-0.32, 1.18, -1.35], [0, 1.1, 0.85], 67], [1, [-0.12, 1.2, -0.5], [0, 1.18, 0.85], 85]], act: {} },
  { id: "6", f: S(6), scene: "room", purpose: "S060 Insert: the King's four Kings land in a fan and lie still", size_angle: "Insert, top down", move: "locked", pov: "bird's eye", composition: "four cards centred, King's side at the top",
    cam: [[0, [0, 1.6, -0.22], [0, 0.76, -0.22], 50], [1, [0, 1.6, -0.22], [0, 0.76, -0.22], 50]], act: {} },
  { id: "7", f: S(7), scene: "room", purpose: "S070 The King sits back, smirking. Sound cuts out at 11.0 s", size_angle: "MCU, long lens", move: "locked", pov: "OTS of the Jester", composition: "King centred",
    cam: [[0, [0.24, 1.4, 1.45], [0, 1.33, -1.0], 102], [1, [0.24, 1.4, 1.45], [0, 1.33, -1.0], 102]], act: {} },
  { id: "8", f: S(8), scene: "room", purpose: "S080 Silence. The Jester flicks his cards toward the King and out of frame, backs only", size_angle: "MCU", move: "locked", pov: "OTS of the King", composition: "Jester centred, the cards leave through the bottom of frame",
    cam: [[0, [-0.12, 1.2, -0.5], [0, 1.18, 0.85], 85], [1, [-0.12, 1.2, -0.5], [0, 1.18, 0.85], 85]], act: {} },
  { id: "9", f: S(9), scene: "room", purpose: "S090 Insert: four jokers on the felt; the fourth skids in at 13.3 s, then all still", size_angle: "Insert, top down", move: "locked", pov: "bird's eye", composition: "four cards in a row, King's side at the top",
    cam: [[0, [0, 1.6, 0.22], [0, 0.76, 0.22], 50], [1, [0, 1.6, 0.22], [0, 0.76, 0.22], 50]], act: {} },
  { id: "10", f: S(10), scene: "room", purpose: "S100 The royals frozen. Only the Jack's jaw drops", size_angle: "MS, OTS of the Jester", move: "locked", pov: "OTS of the Jester", composition: "King top centre, Queen left, Jack right, the jokers on the felt",
    cam: [[0, [0.2, 1.6, 1.6], [0, 0.95, -0.25], 22], [1, [0.2, 1.6, 1.6], [0, 0.95, -0.25], 22]], act: {} },
  { id: "11", f: S(11), scene: "room", purpose: "S110 He rakes the pot and the jokers back and fans the cards at his chest: loops to frame one", size_angle: "MS, low over the felt", move: "locked", pov: "OTS of the King", composition: "same as S010",
    cam: [[0, [-0.34, 1.22, -1.4], [0, 1.0, 0.78], 58], [1, [-0.34, 1.22, -1.4], [0, 1.0, 0.78], 58]], act: {} },
];

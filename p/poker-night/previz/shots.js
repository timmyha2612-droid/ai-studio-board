// Poker Night (ai-studio example). Units are metres, Y up; the table centre is the origin.
// ONE TAKE (Tim, 3 Dec 2026: "one shot around 20 seconds ... doing in one take ... go in natural pace"): a single continuous
// camera move, 0 to 468 frames = 19.5 s at 24 fps, vertical 9:16, 36 mm sensor on the tall side. The story timing is the
// same as the old 11-shot board (kept in shots_multi_11.js): every beat in scene.js happens at the same second.
// Camera keys: [time 0..1 of the shot, position, target, lens mm]. timed: true = each key lands at its own time.
// Seated layout: Jester at +z facing the King at -z; Queen at -x facing +x; Jack at +x facing -x; the lamp over the centre.
window.PROJECT = { key: "poker-night", title: "Poker Night", phoneUrl: "https://timmyha2612-droid.github.io/ai-studio-board/p/poker-night/previz/index.html", sub: "One take, 19.5 s at 24 fps, 9:16. Grey-box previz: camera, blocking and story only. The camera circles the table once and lands back on its first frame, so it loops." };
window.SCENES = {
  room: { place: "INT. BACK ROOM, early 1900s", time: "Night", mood: "tense, smoky, still",
          blocking: "Jester at the near end, King across under the lamp; Queen frame left; Jack frame right; all seated, the pot in the centre",
          light: "one low cone-shaded tungsten pendant over the table, green bounce off the felt, walls lost in black, flat haze under the shade",
          color: "#1f5a3f", bg: 0x101214, fog: [0x101214, 4, 9], key: { color: 0xffc27a, intensity: 0.6, pos: [0.3, 3, 0.2] }, amb: 0.5 },
};
const T = s => +(s / 19.5).toFixed(4);   // seconds -> 0..1 of the take
window.SHOTS = [
  { id: "1", f: [0, 468], scene: "room", timed: true,
    purpose: "ONE TAKE: the Jester shoves all in; the camera circles the table past the Queen and the King, rises over the felt for the flick and the four jokers, drops to the Jack's dropped jaw and lands back over the King's shoulder as the Jester rakes it all in (loops)",
    size_angle: "MS to MCU, low over the felt, one rise to a high angle", move: "slow continuous orbit, clockwise seen from above, one rise and fall", pov: "objective, starts and ends OTS of the King",
    composition: "each beat framed as it happens; the lamp stays in or near the top of frame",
    beats: [
      [0.0, "OTS of the King on the Jester. 0.3 to 1.1 s he shoves all his stacks into the pot"],
      [2.7, "drift right past the King's sword shoulder"],
      [3.8, "over the Jack's shoulder: the Queen's eyes slide from the pot to the Jester (3.2 to 4.5 s)"],
      [5.3, "past the Jack, the whole table in frame"],
      [6.9, "behind the Jester's shoulder: the King, cigar smoke"],
      [8.3, "tilt down to the felt: the King's four Kings land in a fan (8.6 s)"],
      [9.7, "back up to the King: he sits back, smirking (10.1 to 10.9 s). Sound cuts out at 11.0 s"],
      [11.3, "rise over the Jester's head: he flicks his cards across (11.6 s)"],
      [13.0, "high over the felt: four jokers, the fourth skids in at 13.3 s"],
      [14.6, "drop behind the Queen: the royals frozen, the Jack's jaw drops (15.2 s)"],
      [17.0, "round behind the King again: the Jester rakes the pot and the jokers back (17.2 to 19.1 s)"],
      [19.5, "the first frame again, so it loops"],
    ],
    cam: [
      [T(0.0),  [-0.30, 1.20, -1.50], [0.00, 1.05, 0.80], 40],
      [T(1.8),  [-0.18, 1.22, -1.38], [0.00, 1.08, 0.78], 45],
      [T(2.7),  [ 0.55, 1.26, -1.50], [-0.30, 1.15, 0.20], 42],
      [T(3.8),  [ 1.40, 1.30, -0.80], [-0.95, 1.33, 0.00], 55],
      [T(5.3),  [ 1.55, 1.32,  0.45], [-0.30, 1.20, -0.45], 38],
      [T(6.9),  [ 0.40, 1.34,  1.55], [0.00, 1.32, -0.92], 60],
      [T(8.3),  [ 0.30, 1.48,  1.30], [0.00, 0.80, -0.30], 45],
      [T(9.7),  [ 0.28, 1.40,  1.42], [0.00, 1.32, -0.98], 70],
      [T(11.3), [ 0.12, 1.85,  0.85], [0.00, 0.80, 0.15], 35],
      [T(13.0), [ 0.02, 1.95,  0.70], [0.00, 0.77, 0.22], 32],
      [T(14.6), [-1.35, 1.32,  0.70], [0.95, 1.30, 0.00], 50],
      [T(15.8), [-1.60, 1.28, -0.40], [0.30, 1.15, 0.20], 40],
      [T(17.0), [-0.55, 1.22, -1.40], [0.00, 1.05, 0.78], 42],
      [T(19.5), [-0.30, 1.20, -1.50], [0.00, 1.05, 0.80], 40],
    ], act: {} },
];

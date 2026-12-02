// Poker Night (ai-studio example). Units are metres, Y up; the table centre is the origin.
// ONE TAKE (Tim, 3 Dec 2026: "one shot around 20 seconds ... doing in one take ... go in natural pace"): a single continuous
// camera move, 0 to 468 frames = 19.5 s at 24 fps, vertical 9:16, 36 mm sensor on the tall side. The story timing is the
// same as the old 11-shot board (kept in shots_multi_11.js): every beat in scene.js happens at the same second.
// Camera keys: [time 0..1 of the shot, position, target, lens mm]. timed: true = each key lands at its own time.
// Seated layout: Jester at +z facing the King at -z; Queen at -x facing +x; Jack at +x facing -x; the lamp over the centre.
window.PROJECT = { key: "poker-night", title: "Poker Night", phoneUrl: "https://timmyha2612-droid.github.io/ai-studio-board/p/poker-night/previz/index.html", sub: "One take, 19.5 s at 24 fps, 9:16. Grey-box previz: camera, blocking and story only. The Jester goes all in, the King calls and shows four Kings, the Jester shows four jokers, rakes the pot and takes the crown." };
window.SCENES = {
  room: { place: "INT. BACK ROOM, early 1900s", time: "Night", mood: "tense, smoky, still",
          blocking: "Jester at the near end, King across under the lamp; Queen frame left; Jack frame right; all seated, the pot in the centre",
          light: "one low cone-shaded tungsten pendant over the table, green bounce off the felt, walls lost in black, flat haze under the shade",
          color: "#1f5a3f", bg: 0x101214, fog: [0x101214, 4, 9], key: { color: 0xffc27a, intensity: 0.6, pos: [0.3, 3, 0.2] }, amb: 0.5 },
};
const T = s => +(s / 19.5).toFixed(4);   // seconds -> 0..1 of the take
window.SHOTS = [
  { id: "1", f: [0, 468], scene: "room", timed: true,
    purpose: "ONE TAKE. Conflict: the Jester goes all in, the King calls, the others fold, the King shows four Kings and reaches for the pot. Resolution: the Jester stops his hand, shows four jokers, rakes it all in and puts the King's crown on his own head",
    size_angle: "high wide four-shot over the Queen's shoulder, creeping to a medium on the King, one tilt to the felt", move: "one slow creep in, one tilt down and up, one ease out", pov: "objective, over the Queen's shoulder",
    composition: "all four faces and the felt readable from one side; the King left of centre facing camera, the Jester right in three-quarter; the lamp at the top of frame",
    beats: [
      [0.3, "the Jester shoves all in"],
      [3.6, "the King calls: his chips into the pot"],
      [5.0, "the Jack folds; 5.6 the Queen folds"],
      [8.6, "the King lays down four Kings and smirks"],
      [9.4, "he reaches for the pot"],
      [10.3, "the Jester's hand lands on the pot. 11.0 s: silence"],
      [11.6, "the Jester flicks his cards: four jokers, the fourth skids in at 13.3 s"],
      [13.6, "the King's hand pulls back; 15.2 s the Jack's jaw drops"],
      [15.5, "the Jester rakes it all in"],
      [17.4, "he lifts the King's crown and sets it on his own hood (19.0 s)"],
    ],
    cam: [
      [T(0.0),  [-1.55, 1.62,  0.70], [0.05, 0.95,  0.00], 30],
      [T(5.5),  [-1.42, 1.56,  0.63], [0.05, 1.00, -0.05], 33],
      [T(9.8),  [-1.28, 1.48,  0.52], [0.00, 1.15, -0.35], 42],
      [T(12.8), [-1.24, 1.62,  0.55], [0.00, 0.78,  0.12], 40],
      [T(15.0), [-1.24, 1.46,  0.52], [0.00, 1.22, -0.55], 46],
      [T(19.5), [-1.48, 1.52,  0.72], [0.00, 1.20,  0.20], 34],
    ], act: {} },
];

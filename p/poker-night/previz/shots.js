// Poker Night (ai-studio example). Units are metres, Y up; the table centre is the origin.
// ONE TAKE (Tim, 3 Dec 2026: "one shot around 20 seconds ... doing in one take ... go in natural pace"): a single continuous
// camera move, 0 to 468 frames = 19.5 s at 24 fps, vertical 9:16, 36 mm sensor on the tall side. The story timing is the
// same as the old 11-shot board (kept in shots_multi_11.js): every beat in scene.js happens at the same second.
// Camera keys: [time 0..1 of the shot, position, target, lens mm]. timed: true = each key lands at its own time.
// Seated layout: Jester at +z facing the King at -z; Queen at -x facing +x; Jack at +x facing -x; the lamp over the centre.
window.PROJECT = { key: "poker-night", title: "Poker Night", phoneUrl: "https://timmyha2612-droid.github.io/ai-studio-board/p/poker-night/previz/index.html", sub: "One take, 19.5 s at 24 fps, 9:16. Grey-box previz: camera, blocking and story only. The Jester goes all in and wins with four jokers; the King, beaten, shuffles him into the deck, deals him face up as a card and takes the pot." };
window.SCENES = {
  room: { place: "INT. BACK ROOM, early 1900s", time: "Night", mood: "tense, smoky, still",
          blocking: "Jester at the near end, King across under the lamp; Queen frame left; Jack frame right; all seated, the pot in the centre",
          light: "one low cone-shaded tungsten pendant over the table, green bounce off the felt, walls lost in black, flat haze under the shade",
          color: "#1f5a3f", bg: 0x101214, fog: [0x101214, 4, 9], key: { color: 0xffc27a, intensity: 0.6, pos: [0.3, 3, 0.2] }, amb: 0.5 },
};
const T = s => +(s / 19.5).toFixed(4);   // seconds -> 0..1 of the take
window.SHOTS = [
  { id: "1", f: [0, 468], scene: "room", timed: true,
    purpose: "ONE TAKE. Conflict: the Jester goes all in, the King calls, the others fold, the King shows four Kings and reaches for the pot; the Jester stops him and shows four jokers. Escalation: the King explodes, slams the table and grabs the deck. Resolution: he shuffles the Jester into the deck and deals him face up, trapped in a card; he takes the pot and smiles, evil, into the lens",
    size_angle: "high wide down the table over the Jester's shoulder, creeping to a medium on the King, one tilt to the felt, a push in to the King's smile over the Jester card", move: "slow creep in, a tilt down and up, a tilt to the dealt card, slow push in to the end", pov: "over the Jester's shoulder, then his empty seat",
    composition: "the Jester's hood and shoulder in the lower left foreground, the King centred across the table facing camera, the Queen and the Jack at the edges, the felt and the cards readable, the lamp at the top; at the end the Jester card in the lower foreground, the King's smile above it",
    beats: [
      [0.3, "the Jester shoves all in; the King looks down at the chips and back up"],
      [3.6, "the King calls: his chips into the pot"],
      [5.0, "the Jack folds; 5.6 the Queen folds"],
      [8.6, "the King lays down four Kings and smirks"],
      [9.4, "he reaches for the pot"],
      [10.3, "the Jester's hand lands on the pot. 11.0 s: silence"],
      [11.6, "the Jester flicks his cards: four jokers, the fourth skids in at 13.3 s"],
      [13.6, "the King's smirk dies"],
      [14.0, "he slams the table (the lamp swings, the cards jump) and half stands; the Queen and the Jack recoil"],
      [14.5, "he grabs the deck and lifts it to his chest"],
      [15.0, "he riffle-shuffles: the Jester flattens like paper, spins out of his chair and is sucked into the deck (16.1)"],
      [16.6, "he squares the deck and sits"],
      [16.9, "he deals one card face up to the Jester's empty seat: the Jester, trapped in it, pounding on the paper"],
      [17.6, "he drags the whole pot, jokers and all, to himself"],
      [18.6, "he smiles, evil, into the lens"],
    ],
    cam: [
      [T(0.0),  [0.38, 1.72,  1.80], [0.00, 1.00, -0.35], 30],
      [T(5.5),  [0.34, 1.68,  1.66], [0.00, 1.02, -0.40], 33],
      [T(9.8),  [0.30, 1.62,  1.52], [0.00, 1.20, -0.70], 42],
      [T(12.8), [0.30, 1.78,  1.50], [0.00, 0.78,  0.05], 36],
      [T(14.2), [0.32, 1.66,  1.62], [0.00, 1.30, -0.85], 36],
      [T(16.2), [0.30, 1.62,  1.55], [0.00, 1.12, -0.55], 40],
      [T(17.4), [0.30, 1.70,  1.45], [0.00, 0.85,  0.20], 38],
      [T(19.5), [0.24, 1.58,  1.32], [0.00, 1.15, -0.55], 48],
    ],
    act: {} },
];

// Wheelie Horse (rough previz, built at intake with the idea card). Metres, Y up. The rider travels along +X and
// stays at the origin while the road runs under him (shots 1 to 4); in shot 5 the world stops and the horse rides away.
// Frames at 24 fps (0 to 216 = 9 s). Camera keys: [offset 0..1, position, target, lens mm], vertical 9:16.
window.PROJECT = { key: "wheelie-horse", title: "Wheelie Horse", phoneUrl: "https://timmyha2612-droid.github.io/ai-studio-board/p/wheelie-horse/previz/index.html", sub: "9 s at 24 fps, 9:16. Rough grey-box previz: timing, camera and blocking only. A rider pulls a wheelie; at the top of it the bike becomes a rearing horse; the hooves land and he gallops off like he meant it." };
window.SCENES = {
  road: { place: "EXT. EMPTY TWO-LANE ROAD, open country", time: "Late afternoon", mood: "cool, epic, unhurried power",
          blocking: "rider and bike centre frame travelling frame-left to frame-right; the road runs to the horizon; fence posts on the far side",
          light: "low sun from behind the rider's direction of travel, long shadows across the road, warm dust in the air",
          color: "#b98a4a", bg: 0xcdb892, fog: [0xcdb892, 18, 70], key: { color: 0xffd9a0, intensity: 1.1, pos: [-6, 5, 4] }, amb: 0.7 },
};
const F = [0, 48, 84, 132, 168, 216];
const S = n => [F[n - 1], F[n]];
window.SHOTS = [
  { id: "1", f: S(1), scene: "road", purpose: "S010 He rides fast and steady: he owns this road", size_angle: "WS, low three-quarter front", move: "slow push in", pov: "objective", composition: "rider a quarter of frame height, road line leading to him, sky above",
    cam: [[0, [7.5, 0.5, 3.2], [0, 1.0, 0], 35], [1, [6.2, 0.5, 2.8], [0, 1.0, 0], 35]], act: {} },
  { id: "2", f: S(2), scene: "road", purpose: "S020 He yanks the bars and the front wheel climbs", size_angle: "MS, low profile", move: "locked, travelling with him", pov: "objective", composition: "bike in profile, front wheel rising through the top third",
    cam: [[0, [-0.2, 0.5, 6.0], [-0.2, 1.2, 0], 28], [1, [-0.2, 0.5, 6.0], [-0.2, 1.5, 0], 28]], act: {} },
  { id: "3", f: S(3), scene: "road", purpose: "S030 The hard part: at the top of the wheelie the bike is a rearing horse. Same pose, same profile", size_angle: "MS, low profile, same axis as S020", move: "locked, travelling with him", pov: "objective", composition: "the raised wheel and the raised forelegs share one silhouette; rider centred",
    cam: [[0, [0.0, 0.6, 6.6], [0.1, 1.75, 0], 28], [1, [0.0, 0.6, 6.6], [0.1, 1.75, 0], 28]], act: {} },
  { id: "4", f: S(4), scene: "road", purpose: "S040 Hooves land. One hand takes the mane, eyes on the road ahead", size_angle: "MCU, three-quarter front", move: "locked", pov: "objective", composition: "rider's head and hands in the top half, the horse's neck rising into frame bottom left",
    cam: [[0, [3.4, 2.5, 2.3], [0.25, 2.25, 0], 60], [1, [3.4, 2.5, 2.3], [0.25, 2.25, 0], 60]], act: {} },
  { id: "5", f: S(5), scene: "road", purpose: "S050 He gallops off down the road, low over the neck", size_angle: "WS, low from behind", move: "locked, he leaves", pov: "objective", composition: "horse shrinking toward the vanishing point, dust hanging in the foreground",
    cam: [[0, [-3.5, 0.6, 1.4], [6, 1.2, 0], 28], [1, [-3.5, 0.6, 1.4], [14, 1.2, 0], 28]], act: {} },
];

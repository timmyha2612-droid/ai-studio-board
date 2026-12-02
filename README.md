# ai-studio-board

Public hosting for ai-studio's Three.js storyboards and the phone camera, so the phone's motion sensor works over HTTPS (GitHub Pages).

- `p/<project>/index.html`: the 3D board (camera, framing, blocking and timing).
- `p/<project>/phonecam.html`: tilt and turn the phone to aim the board camera, thumb pads to move, record a take per shot.
- `p/<project>/scene.js`: the project's stand-in scene and shot list. Only stand-in shapes, no client material.

The source of these pages lives in the ai-studio plugin (`scripts/board3d/`).

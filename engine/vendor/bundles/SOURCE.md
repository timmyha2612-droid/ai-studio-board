# Vendored bundles (1 Dec 2026)

Installed from npm into `../npm` (`npm install --ignore-scripts --legacy-peer-deps`) and bundled with esbuild 0.25 into one
ES module each, with `three` left external so every bundle uses the page's own three.js (import map, r180 since 1 Dec 2026).

| Bundle | Package | Licence | Notes |
|---|---|---|---|
| `canvas-record.mjs` | canvas-record 6.0.1 | MIT | Exports `Recorder`, `RecorderStatus`, `Encoders`. Use `Encoders.WebCodecsEncoder` (the browser's own encoder). `h264-mp4-encoder` is aliased to its web build. Tested: 96 frames of #25 to a 208 KB MP4 in 0.5 s. |
| `instanced-mesh.mjs` | @three.ez/instanced-mesh 0.3.16 | MIT | `InstancedMesh2`: one draw call for many copies, per-copy culling and LOD, skinned (animated) copies. Needs three >= 0.159. |
| `spark.mjs` | @sparkjsdev/spark 2.4.0 | MIT | Gaussian splats in three.js. Needs three >= 0.180: the board is on r180, and a test splat cloud draws. |

Rebuild: `cd ../npm && ./node_modules/.bin/esbuild e_<name>.js --bundle --format=esm --platform=browser --target=es2022 --external:three --outfile=../bundles/<name>.mjs`
(canvas-record also needs `--alias:h264-mp4-encoder=./node_modules/h264-mp4-encoder/embuild/dist/h264-mp4-encoder.web.js`).

## Wired in (1 Dec 2026)

- **canvas-record**: the board's "Render MP4" button (next to Play) renders the current shot's 4 s clip, clay or look, at 720x1280, 24 fps,
  96 frames, and posts it to `tools/mp4_sink.py` (127.0.0.1:8768), which saves it in `render/mp4/` and never overwrites. Start the
  receiver with `python3 tools/mp4_sink.py` if the button says "Receiver off". In `?edit` your Theatre keys are in the clip.
- **instanced-mesh**: the #20 herd's 260 markers draw as four `InstancedMesh2` batches (torso, lower mass, head, legs), now with legs in
  a rotary gallop (L-117). The marker groups still drive every path, so the herd's travel is unchanged. Key L toggles legs.
- **Spark**: tested on `index-r180.html`, a copy of the board on three r180. The board renders the same as r160 (shots 1, 6, 12, 25
  pixel-identical, #20 44-48 dB PSNR), the herd batches work, and a test cloud of 4,000 splats draws. On Tim's yes the main board moved to r180 the same day (backup: `render/index.before-v26-r180.html`); the test copy was removed.

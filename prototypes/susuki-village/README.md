# Shinobi Hollow in Susuki (prototype)

A small village to walk through, drawn with [Susuki](https://github.com/Baylel-Games/susuki), an open-source pixel-art engine whose objects are stacks of flat slices, so the camera can turn around them. It is a test of a look. It is separate from the game: nothing in `index.html` uses it, and it never reads a save.

![The village by day](pictures/day.jpg)
![The keep at night](pictures/keep.jpg)
![The bridge, with the camera turned](pictures/bridge.jpg)

## What is here

| Path | What |
|---|---|
| `source/art/objects.js` | The new models, drawn in code: keep, farmhouse, smithy, teahouse, storehouse, watchtower, sakura, bamboo, bridge, paddy, paper lantern, stall, goods |
| `source/main.rs` | The village: layout, villagers' routes, lamps, day and night, walking and collisions |
| `web/` | The built browser version, and a filmed walk shown when the browser has no WebGPU |
| `setup.sh` | Fetches the engine at the version used and builds the art |

Pines, maples, rocks, grass, the torii, stone lanterns and banners are Susuki's own art. The villagers are its lamplighter figure in other robes. Susuki is MIT licensed: see `SUSUKI-LICENSE.txt`.

## Run it

```sh
sh prototypes/susuki-village/setup.sh
cd ../susuki-village-build && cargo run --release --example hollow
```

WASD or arrows walk, Shift runs, Q/E turn the camera, T/G tilt, 1 to 4 zoom.

A scripted player at the same controls checks the walk (exit code 1 if it gets stuck, enters a wall or misses the keep):

```sh
cargo run --release --example hollow -- --bench --scene probe --size 640x360
```

The browser version needs a web server, because it loads a WebAssembly file: `npx http-server prototypes/susuki-village/web`.

To rebuild it, in the build folder: `cargo run --release --example hollow -- --pack examples/hollow/hollow.pack`, then build the `hollow` example for `wasm32-unknown-unknown` and run `wasm-bindgen --target web` (0.2.130) on the result. If the `.wasm` size changes, change `total` in `web/index.html`: it only drives the progress bar.

## Its own site

`web/` is a finished static site called Open Ninja Village, meant for `open-ninja-village.pages.dev` on Cloudflare Pages. It is separate from the game's own site. Settings when the project is connected to this repository: project name `open-ninja-village`, no framework, no build command, output folder `prototypes/susuki-village/web`.

## Known limits

- **The browser version has not been seen running.** It loads and starts without an error, but the machine it was built on cannot show any WebGPU picture, not even a plain test one.
- Speed on a real graphics card has not been measured. Without one: about 25 frames a second at 640 x 360.
- Sakura can cover people on the lane, the lantern light on earth is too orange, and all villagers share one body.
- There is nothing to do but walk: no building, economy, battles or saves.

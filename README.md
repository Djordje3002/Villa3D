<h1 align="center">Villa Sola</h1>

<p align="center">Walk through a two-storey Mallorca villa, from the timber screens at the entrance to the pool terrace.</p>

<p align="center"><a href="https://djordje3002.github.io/Villa3D/"><strong>Tour the villa ↗</strong></a> &nbsp; · &nbsp; Three.js · C++ · Baked lighting</p>

[![The two-storey Villa Sola model with timber screens, floor-to-ceiling windows and a pool](view-0.jpg)](https://djordje3002.github.io/Villa3D/)

[Explore the model](villa.mjs) · [See the lighting code](bake.cpp)

## Watch the doorway

Slow down as you approach the kitchen. The glass doors retract while the camera changes its focus from the whole room to the island. All five views belong to one model, so you can look back from the pool and see the room you just crossed.

## Try the tour

- Choose **Play tour** for a guided pass from the entrance to the pool.
- Scroll or swipe vertically to change rooms. Drag horizontally to adjust the angle in 3D.
- Open **Floor plan** to jump between rooms. The arrow keys also work. Home and End take you to the exterior and the terrace.

| Living room | Kitchen |
| --- | --- |
| ![Linen seating and stone table](view-1.jpg) | ![Pendant lights over the kitchen island](view-2.jpg) |
| **Primary suite** | **Pool terrace** |
| ![Oak headboard and reading lights](view-3.jpg) | ![Pool edge with a view back into the kitchen](view-4.jpg) |

## How it works

**One model, five camera positions.** [villa.mjs](villa.mjs) constructs the building, furniture and planting in metres from Three.js primitives. [renderer.mjs](renderer.mjs) interpolates the camera position, focus and framing separately, adding an arc to clear the slab between floors. A pair of glass panels retracts as the camera approaches.

**Lighting before runtime.** [bake.cpp](bake.cpp) traces hemisphere and sun rays against simplified bounding boxes. Each vertex stores two bytes in `light.bin`. The trade-off is that the sun stays fixed and moving glass casts no dynamic shadows. [scene.mjs](scene.mjs) merges geometry into six batches, separating the doors and glass from the static structure.

**Materials and motion.** The shaders add oak grain, stone variation, view-dependent glass and animated pool highlights. The camera respects reduced motion. Without WebGL 2, navigation switches to the five still renders above. [posters.mjs](posters.mjs) rasterizes those views from the same model using a depth buffer on the CPU.

## Run locally

Open `index.html` directly or serve the repository root with `python3 -m http.server 8000`. The bundled site contains its own renderer and lighting data. No API keys or backend are required.

For development, use Node.js 22.17 or later. A full lighting rebuild also needs a C++17 compiler available as `c++` on macOS or Linux.

```sh
npm install
npm test
npm run bundle
```

Use `npm run bundle` for camera controls and shader edits. Run `npm run build` after changing geometry to regenerate the lighting, browser bundle and stills, then run `npm test` again. The tests check mesh indices, lighting coverage, camera targets and fallback files.

GitHub Pages serves the root of `main`. Commit the rebuilt assets with source changes.

## Credits

A creative development project by [Djordje3002](https://github.com/Djordje3002). The architecture, interface and models are a portfolio concept. The browser bundle includes [Three.js](THREE-LICENSE.txt) under the MIT license.

[Tour the villa ↗](https://djordje3002.github.io/Villa3D/) · [More interactive projects](https://github.com/Djordje3002#03--creative-development--3d)

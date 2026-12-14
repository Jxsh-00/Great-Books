# The Old Man and the Sea · A Pulitzer Prize Literary Experience

**Phase 6A–6B · Local release candidate**

[Start the voyage](http://127.0.0.1:8746/) · [Open the reading guide](http://127.0.0.1:8746/reader.html#t0) · [Review the academic matrix](../ACADEMIC.md) · [Test results and classroom checklist](RELEASE.md) · [Screenshot gallery](../../phase-6-review/index.html)

The site studies the Pulitzer Prize through Ernest Hemingway’s 1953 Fiction award. Use the ten cinematic chapters as prompts or start directly with the fifteen HTML readings. Select Topics on small screens, follow a citation to its MLA entry and use browser Back to resume. Stills keeps the narrative accessible without 3D. The reader also works with scripting disabled.

## Run from open-sea

Use Node 24 and npm. In a fresh checkout install the locked dependency with `npm ci --ignore-scripts --no-audit --no-fund`. In an existing checkout with the locked Three.js already installed, start with the tests.

```powershell
npm test
npm start
```

Development uses [port 8744](http://127.0.0.1:8744/). To make a static copy, in a second shell in the same folder run the following. Skip starting a second server if the local review preview is already listening on 8746.

```powershell
npm run build
python -B -m http.server 8746 --bind 127.0.0.1 --directory dist
```

This Python example is for functional review. It does not reproduce compression. The current Express review server and the [release guide](RELEASE.md) describe the measured configuration. Only `open-sea/dist` is a hosting artifact. Keep the historic root site intact. No publication is authorized.

## Archived Phase 5B · The Old Man and the Sea

[Start with the Pulitzer Prize](http://127.0.0.1:8744/reader.html#t0) · [Voyage](http://127.0.0.1:8744/) · [Academic compliance](../ACADEMIC.md) · [Review captures](../../phase-5b-review/index.html)

Start the same loopback server with the commands under Run locally. Use Topics on a phone. Follow an in-text citation to its entry and use browser Back to resume. A voyage link in the reader returns to the saved scene when entered from the film. See [production notes](PRODUCTION.md) for current test instructions, limitations and measurements. The older technical records below describe earlier milestones.

## Phase 5A · The Old Man and the Sea

[Launch the voyage](http://127.0.0.1:8744/) · [Guide](http://127.0.0.1:8744/reader.html#t0) · [Review frames and film](../../phase-5a-review/index.html)

Run the local commands below. Scroll through all ten chapters in one document, or choose Chapters to jump. The reading guide returns to your saved position. See [production notes](PRODUCTION.md) for URL conventions, lifecycle and measurement details, [inventory](ASSETS.md) for provenance and [academic requirements](../ACADEMIC.md) for the classroom crosswalk. Phase 5B review is pending.

## Archived Phase 4 · Open sea and asset studies

[Production notes](PRODUCTION.md) · [Inventory](ASSETS.md) · [Phase 4 review](../../phase-4-review/index.html)

Chapter 05 is the working prototype. Choose **Chapters → Asset studies** to open a bounded route. Each route samples its own transition on the same renderer implementation. Switching study links navigates to another document. No ten-chapter playback is wired. See the current notes for revisions to the stern camera, stills, timings and resource counts.

### Approved Phase 3B checkpoint · a17e491

[Live preview](http://127.0.0.1:8744/) · [Reader](http://127.0.0.1:8744/reader.html#t4) · [Local review gallery](../../phase-3b-review/rowing/index.html)

This is an isolated Chapter 05 technical prototype. Phase 3A remains the visual baseline. The original guide and other nine chapters are outside this implementation. All project material is under GBOOKS. The gallery sits beside the checkout.

## Run locally

Use PowerShell with Node.js (tested with 24.14.0). The dependency is installed here. After a fresh checkout, run `npm.cmd ci --ignore-scripts --no-audit --no-fund --cache ../../.npm-cache` in this directory first.

```powershell
Set-Location 'C:\Users\Nash\Documents\GBOOKS\Great-Books\open-sea'
npm.cmd test
npm.cmd start
```

Visit http://127.0.0.1:8744/ while the server runs. Stop a foreground server with Ctrl+C. Use HTTP for browser module imports. The local Node server binds to loopback and serves static files with gzip. No build, cloud service or API key is required. Vite would add tooling without a useful build step for this single entry point.

Scroll normally, use Home, End or Page Down, or jump with percentages and the Chapters menu. Stills switches to the five local WebP renders. Chapters also contains Automatic, High and Lean settings. The reduced-motion preference takes priority. Sound is opt-in synthesized surf. The guide's Open sea link returns to the originating fraction. The chapter menu lists the five available compositions. The ten-part rail preserves the approved journey context.

## Phase 3B implementation record

- **src/app.js** is the only animation scheduler. A sticky viewport occupies four viewport heights of native travel. Each frame reads the scroll fraction directly. Ambient time continues separately and uses a bounded step after stalls. The chapter dialog, offscreen state and background tabs suspend rendering. Scene resources are disposed on page exit. Static mode stops drawing and keeps the stage available for fast return.
- **src/timeline.js** interpolates distance, elevation, azimuth, subject coordinates, aim height, aim depth and field of view with slope-limited cubics. Each field interpolates between dedicated wide and portrait tracks. Near-square windows shift the stern slightly right and widen the lens framing for the first part of the shot to preserve the left caption. The camera uses an off-axis projection. Warm raking light shifts toward a higher, cooler sky as the camera climbs. The same sun direction drives water, sky and boat shadows. A short opacity transition changes the thought around each midpoint. The book link stays available.
- **src/waves.js** defines 12 directional components in metres with gravity-based frequencies. The frame travels at 0.64 m/s. JavaScript samples the center, bow, stern, port and starboard. Filtered heave, pitch and roll have bounded lag. **src/ocean.js** generates the GLSL terms from the same rows. A dense radial mesh thins toward the fog. Long-distance displacement falls away while analytical slopes, band-limited fine ripples, Fresnel reflection, subsurface color, glints, haze, a procedural sky and a tapered wake convey distance. A local cutout keeps water out of the central hull. Depth color and foam are visual approximations.
- **src/skiff.js** builds one 4.82 m hull from shaped strakes, a transom, rub rails, thwarts, floorboards, ribs and fittings. Oars, lashings, coiled line and an oarsman are geometry. The keel datum is approximately 0.30 m below calm water. Wood, worn paint, straw, skin, linen and metallic fittings use local procedural materials. Fixed geometry is batched by finish. **src/stroke.js** animates the forward-facing rower with a roughly 4.1 s push stroke. The torso rotates around the seat. Each oar pivots on its own rowlock. The blades turn edge-on for the drive and flatten on recovery. Three iterations sample the moving surface beneath each blade and adjust its elevation. A two-link inverse kinematics solve connects each shoulder and grip. Blade contacts and the hull create disturbed water and flecks of foam in the ocean shader. The drift is prescribed, so stroke force does not accelerate the hull.
- **src/stage.js** owns one renderer, one canvas, lighting, quality changes and disposal. High caps DPR at 1.65 and about 2.3 million pixels. Lean caps it at 1 and 830,000 pixels, reduces rings, omits shadows and simplifies slope and ripple work. Automatic starts high and drops to Lean after a 90-frame window with median frame time over 24 ms. Manual selection can restore High. The generated RGBA textures occupy about 2 MiB before mipmaps. The high shadow map is 1024 square.
- **reader.html** contains all ten provisional academic topics as plain HTML. Fragment navigation and the topic list work without JavaScript. **src/return.js** restores the exact position when available. The first poster is ordinary HTML and remains available through import, initialization or shader failure. Context loss reveals a poster. Restoration attempts a new stage. No mandatory preloader or other cinematic chapters load.

### Camera marks

| Progress | Wide distance / pitch | Portrait distance / pitch | Aim |
|---|---|---|---|
| 0% | 3.48 m / 19° | 3.43 m / 20° | Stern, handwork and worn wood |
| 25% | 8.35 m / 19° | 6.85 m / 20° | Both oars and their reach |
| 50% | 14.6 m / 17° | 12.6 m / 22° | Boat right of center, horizon above |
| 75% | 39 m / 34° | 30 m / 36° | Wake with sun to the right |
| 100% | 102 m / 89.6° | 73 m / 89.6° | Overhead, no horizon |

### Provenance

Three.js 0.180.0 is the only npm dependency, pinned in package-lock.json, MIT license in node_modules/three/LICENSE. The browser imports its two minified local ES modules. Cormorant Garamond and Geist were copied from the approved study together with their SIL Open Font Licenses. The editorial text, controls, SVG details and palette derive from Phase 3A. The procedural scene, noise, skiff and Web Audio synthesis were authored for this prototype. No third-party 3D model or Liberty media was used. The ten fallback stills are direct WebP exports from this scene at simulation time 1.6 s. Only the initial orientation's first poster is requested on normal entry. The gallery compares the approved AI-generated studies with actual browser renders. The WebM is a browser test recording.

## Phase 3B test record

Use `/?review&time=1.6&at=0.5` for a deterministic visual check. Change at to any fraction in [0,1]. Omit time for animation. In review mode window.seaReview.state exposes pose and draw statistics. Its reset() and samples expose recent animation-frame intervals in milliseconds. To refresh a poster, call window.seaReview.still() in fixed-time mode at the required viewport and save its WebP data URL. Reference export viewports were 1440 × 900 and 468 × 1013.

- Node tests verify reversibility and continuity over 1,001 positions at seven aspect ratios. A 180-second, 60 Hz simulation found relative water at five samples between −0.194 and +0.173 m. This checks the sample points, not every triangle at every instant.
- Three-minute rowing test at 60 Hz checks both hands against their grips and upper/lower arm endpoints. Maximum joint separation was below 0.001 m. All mesh positions, normals, texture coordinates and bounding spheres passed finite-value checks.
- Playwright Chromium 159 reported hardware-backed ANGLE D3D11 with AMD Radeon 780M graphics for this run. After 850 ms warm-up the browser drove an eight-second native forward and reverse sweep. Frame intervals come from the rendering scheduler. They measure browser callback cadence, not GPU execution time. The earlier stationary-figure pass used an NVIDIA RTX 5050 laptop GPU at a different refresh rate, so the two runs cannot quantify the incremental cost of rowing.

| Viewport and tier | Render buffer | Median FPS | Mean FPS | p95 interval | Cold transfer |
|---|---|---|---|---|---|
| Desktop 1440 × 900 High | 1440 × 900 | 59.88 | 59.54 | 17.4 ms | 550,938 B |
| Desktop 1440 × 900 Lean | 1152 × 720 | 59.88 | 59.41 | 17.5 ms | 550,938 B |
| 390 × 844 DPR 3 High emulation | 644 × 1393 | 59.88 | 59.91 | 17.4 ms | 384,544 B |

Each cold load had 16 requests, including headers, gzip, fonts and first poster. Both sizes met the 1.5 MB target. High and Lean exceeded the 55 FPS desktop goal. The emulated phone uses the same desktop GPU. Physical mid-range phone performance remains unverified. The articulated rig increases visible draw calls to 26–30 as blade tips enter and leave the view. At the desktop sample endpoint, Lean reduced main-pass triangles from 373,144 to 201,112 and reduced the pixel count by 36%. Both tiers reached similar frame cadence, so Automatic still starts with High.

- Verified all five poses at 1440 × 900, 390 × 844, 320 × 568, 768 × 1024 and 844 × 390. No measured header, link or footer overlaps, undersized primary targets or horizontal overflow. Darkened the header and short-phone progress strip after testing. Worst sampled text backgrounds at the frozen poses gave 4.20∶1 for large type and 6.55∶1 for normal text. This excludes mid-transition fades, changing highlights and icons. It is not a full accessibility audit.
- In this pass, tested exact marker jumps on all five sizes, the forward arrow at 20% (now goes to 25%), Lean → Stills → Lean, and the 75% return through References with a portrait-to-landscape resize. Tested all nine fallback paths including selected Stills. Playwright confirmed the 1280 × 800 silent recording plays and runs approximately 21.9 seconds.
- In the initial pass, wheel, keyboard, touch emulation, jump links, static mode, sound toggle, orientation and a guide detour through References were tested. The 75% return and resize preserved progress. Eight repeat samples during a reverse sweep reproduced the same camera and light values. The guide and References remained accessible with JS disabled, WebGL2 blocked, a failed Three import, shader error, model construction exception, reduced motion switched at runtime, forced context loss and delayed module delivery.
- Inspect [desktop](../../phase-3b-review/rowing/desktop-comparison.jpg), [portrait](../../phase-3b-review/rowing/mobile-comparison.jpg), [additional sizes](../../phase-3b-review/rowing/other-sizes.jpg) and [recording](../../phase-3b-review/rowing/open-sea-scroll.webm).

## Phase 3B review notes

The progression and negative space follow the studies. The rendered stern is taller, the figure more upright and the portrait crop wider at the opening. The midpoint has a cooler, simpler sky. High views reveal a more regular wake and less photographic surface variation than the concepts. The oarsman is articulated but still stylized. Refine posture, fabric and finger detail, and compare blade entry and recovery with reference footage. The stroke is a visual interpretation, not a historical reconstruction. Refine the timing of wake breakup and the hull reflection, which is a shader approximation. The first prototype review gallery remains available one directory above the new rowing study. Verify the close-up through a long motion cycle and test sustained performance on an agreed mid-range phone, Safari, a projector and lower-end integrated graphics. Trackpad behavior relies on native scrolling and was not tested with a physical trackpad. The classroom presentation and assigned edition are still pending. No other cinematic production is authorized.

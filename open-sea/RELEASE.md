# Release candidate · Phase 6A–6B

14 December 2026 · Local review on feat/open-sea-prototype

**Ready for local academic review. Public release is on hold.** No professor sign-off, physical-device acceptance, remote changes or deployment. The specialized guide introduces the Pulitzer Prize and studies Hemingway’s novella through its 1953 Fiction award. The ten scenes offer ways into the readings. The 1954 Nobel recognizes the author. See the [winner record](https://www.pulitzer.org/winners/ernest-hemingway) and [Nobel summary](https://www.nobelprize.org/prizes/literature/1954/summary/).

[Local production preview](http://127.0.0.1:8746/) · [Independent guide](http://127.0.0.1:8746/reader.html#t0) · [Academic acceptance matrix](../ACADEMIC.md) · [204 screenshots](../../phase-6-review/index.html) · [Asset inventory](ASSETS.md) · [Development and build commands](README.md)

## How to reproduce the package

1. Use the `open-sea` directory of this commit. Node 24.14.0 and npm 11.9.0 were used here. In a fresh checkout run `npm ci --ignore-scripts --no-audit --no-fund`, then `npm test` and `npm run build`. The single locked dependency is Three.js 0.180.0. There is no runtime Node service.
2. Development uses `npm start` on 127.0.0.1:8744. Its small Node server maps / to index.html, permits selected local paths and extensions, serves JS, CSS, HTML, WOFF2 and WebP, and optionally gzips text. The import map points straight into the installed Three.js build. The browser resolves all other modules and asset URLs relative to the documents and scripts.
3. [build.mjs](build.mjs) copies only declared paths, normalizes text line endings, rewrites the import map to vendor/ and ships both minified module and core. It strips the review API, disables study selection and removes its menu. Camera math shared with the journey stays in studies.js. Unexpected files and links in dist halt the build for inspection. Nothing is recursively deleted.
4. Serve **only dist/** over HTTP. For a simple local check use the README command. The isolated QA server was Express 5 with compression, ETag and `public, max-age=0, must-revalidate`, bound to 127.0.0.1:8746. No special routes or fallback rewrites. `node static.cjs` in the local phase-6-review folder restarts that harness with its existing dependencies.
5. Verify [/](http://127.0.0.1:8746/), [a fractional chapter](http://127.0.0.1:8746/?quality=lean#encounter/0.76342), [Iceberg Theory](http://127.0.0.1:8746/reader.html#t13) and [a citation](http://127.0.0.1:8746/reader.html#source8). Use the guide from Encounter, visit Works Cited and return. The address should still end in #encounter/0.76342. Fragment routing stays in the browser.

### Vercel plan · manual review before Phase 6C

Only after explicit publication approval and rights review, select the intended repository and approved revision. Check the selected branch before connecting any automatic builds. The [Vercel build guide](https://vercel.com/docs/builds/configure-a-build) makes the project root a separate setting. Set it to **open-sea** in the import or project settings. The original repository homepage would otherwise be served or built by mistake.

| Setting | Expected value |
|---|---|
| Framework preset | Other, framework null |
| Node | 24.x to match local testing |
| Install | npm ci --ignore-scripts --no-audit --no-fund |
| Build | npm run build |
| Output relative to project root | dist |
| Routing | Keep .html paths, cleanUrls false, no SPA rewrite |
| Runtime secrets and environment variables | None required |

[vercel.json](vercel.json) records the build settings. Check the [configuration reference](https://vercel.com/docs/project-configuration/vercel-json) and [cache guidance](https://vercel.com/docs/caching/cache-control-headers). Retain browser revalidation for stable filenames. No immutable caching of unversioned code, HTML, fonts or posters. After authorization, verify the preview’s commit, homepage, deep links, return, MIME types, response headers, network failures, console, mobile audio gesture and keyboard behavior before promoting that exact build. If a published revision fails those checks, keep or restore the prior approved deployment. No hosted build, provider account or live headers were tested.

## Acceptance record

Passed means the named checks actually ran. Partial means there is a stated gap. Not performed and manual review identify outstanding work. Failures found and corrected are listed with their retests.

| Area | Outcome | Evidence and scope |
|---|---|---|
| Academic content | Passed locally | Nine requirements individually reviewed against reader.html and 22 classroom pages. The [matrix](../ACADEMIC.md) records evidence, sources, interpretations and limitations. The group roster matches in order. The chapter menu and closing credits link to the same About article. |
| Source access | Partial | 23 cited records including the private classroom file. Chrome reached 11 destinations normally and met 11 verification challenges. All internal citations work. No verified dead or wrong destinations. Test the challenged links on the teaching network. |
| Node | Passed | 16/16 in the checkout and fresh package installation. Covers boundary poses and order, five cameras, resources, motion, geometry, assets, IDs, source coverage and early route metadata. |
| Voyage | Passed | Begin, ten menu jumps, ten live and static chapters, 101 native scroll samples forward and back with the expected 19 chapter visits, all five camera marks, reversed jumps, replay, direct URLs, history, reload and orientation. Auto, Lean, High, Stills, reduced motion, opt-in sound, stage teardown and forced WebGL context loss and recovery tested. The context recovery test used development instrumentation. |
| Reading | Passed | On each server, 15 topics × seven viewports × two root font sizes = 210 layouts. 90 internal citation visits with visible targets and Back, keyboard iceberg selections and motif links, mobile Topics, Back/Forward and reload, ten exact round trips at .56273, credits, failed Three.js loading and all 15 no-script topics. |
| Static package | Passed | 66 files, 4,883,744 bytes. Compared installed clean archive output with the working build byte for byte. All files responded 200 with expected MIME, cache directives and bytes. Conditional GET returned 304. Development and package paths returned 404. All four fonts, all 38 posters, 15 app modules, two HTML and two CSS files, two vendor modules and three notices accounted for. |
| Package exclusions | Passed within inspection | Allowlist and text scan found no classroom file, primary text, galleries, recordings, tools, tests, caches, dependency tree, local paths, development host, exposed review API or common secret patterns. No unexplained errors or missing site requests observed in normal cross-browser runs. |
| External environments | Not performed | Physical phones, actual Safari, assistive technology, 60 Hz target hardware, classroom projector and provider deployment. See checklist. |

### Loading and restoration

**Failed before repair, passed on retest.** With 4× CPU slowdown, 110 ms latency and a 450,000 B/s download limit, holding the app import exposed a genuine early-click bug. The initial link could send Encounter to the Pulitzer introduction or omit Prologue’s requested fraction. Delaying the return module lost the saved destination. A rapid jump and click could use the previous frame’s link.

The small synchronous entry script registers before the links and validates chapter, topic, fraction, quality and sound. Programmatic jumps publish the requested position immediately. A guide click also reconciles native scrolling since the previous frame. The last pixel of Reflection now preserves 1 exactly. An interior chapter’s 100% mark stays just inside its boundary so it cannot become the next chapter.

A second effect reproduced the earlier .9957672 result three times in 14 immediate Prologue trials, with one other large deviation. Tracing showed the native scroll offset change **before pointerdown**, without an application scroll command, while the sticky title appeared stationary. This was observed under automated pointer positioning. Its frequency for human users is unknown. Keeping the shot fixed while main retains its scroll distance yielded 14 clean diagnostic trials. No arbitrary delay was added.

[Loading regression](tests/loading.mjs) holds app, reader, stage or font requests, clicks real anchors before initialization, reloads with the stage pending, switches still/live, issues four jumps and a guide click within one task, verifies six immediate startup clicks with alternating font barriers and tests the final endpoint. [Reader regression](tests/reader-browser.mjs) and [journey regression](tests/browser.mjs) check the remaining routes. URL assertions run after observable navigation or render states.

### Browser coverage

Windows, headless Playwright 1.56.1. Each engine rendered the live voyage and completed the scroll, chapter, camera, dialog, reader, reference, return, rotation, reduced-motion and still-credit checks. No unexpected console errors, page errors, shader failures or site HTTP errors were observed on these runs.

| Browser | Result | Audio |
|---|---|---|
| Chrome 159.0.8154.59 | Passed | Gesture reached running and switched off |
| Edge 159.0.4402.55 | Passed | Gesture reached running and switched off |
| Playwright Firefox 142.0.1 | Passed after fix | Reached running. Navigation previously tried to suspend a closed context. Teardown now detaches it, guards pending audio work and handles rejected promises. |
| Playwright WebKit 26.0 | Partial | Neither AudioContext constructor was available. The unavailable message worked. Playback unverified. |
| Apple Safari | Not performed | Check iPhone, iPad or Mac directly |

The audio test verifies API state and controls. Audible quality, output device routing and autoplay recovery on Apple devices need a listener. The guide and all lessons remain usable in silence.

## Rendering and transfer

**Passed on the measured machine. Reference hardware remains unverified.** Windows laptop, Chrome 159.0.8154.59 headless, ANGLE Direct3D 11 on NVIDIA GeForce RTX 5050 Laptop GPU, 1440 × 900, DPR 1, High. Observed animation cadence was about 145 Hz. Windows reported 143 Hz at 1920 × 1080 on the NVIDIA controller and 165 Hz at 1920 × 1200 on the AMD Radeon 780M. A headless page cannot establish which physical panel presented a frame. The diagnostic series used a single development page with a 1.2 s warm-up after live rendering, traversing out and back every 30 s. The first trip loaded optional environments. The 300 s run made ten more trips. Some lightweight local tooling ran concurrently. These are requestAnimationFrame intervals including the test driver. They are not measurements of displayed GPU frames.

| Run | Intervals | Median FPS | Mean FPS | p95 ms | p99 ms | Worst ms |
|---|---:|---:|---:|---:|---:|---:|
| 30 s first | 4,234 | 144.93 | 141.13 | 7.1 | 7.5 | 174.0 |
| 30 s warm | 4,309 | 144.93 | 143.60 | 7.1 | 7.2 | 48.6 |
| 30 s warm | 4,312 | 144.93 | 143.73 | 7.1 | 7.3 | 41.7 |
| 300 s warm | 43,111 | 144.93 | 143.70 | 7.1 | 7.2 | 69.5 |
| 30 s separate static build, live rendering | 4,261 | 144.93 | 142.03 | 7.1 | 7.4 | 124.9 |

The extended series measured the Phase 5B renderer before the navigation fixes. The separate release pass repeated the trip after those fixes without the development review API. No camera, mesh or shader redesign. The older 350.8 ms interval in [Phase 5A](PRODUCTION.md) did not recur during these traversals. The exact cause remains unresolved. No inference about different GPUs, real mobile FPS or the 60 Hz acceptance machine follows from these numbers.

- **Allocation and scheduling.** One canvas. First trip grew from 32 geometries and one optional group to 48 geometries, six textures and three groups, then stayed there. Geometry buffers held 14,489,752 bytes after warm-up. Sampled JS heap fluctuated between 25.55 and 50.66 MB over five minutes. No monotonic growth observed. A separate instrumentation run saw at most one pending application frame, zero in Stills with the groups released and one after resume. Peak 39 calls and 444,246 triangles.
- **Startup remains a limitation.** The CPU profile showed 1,042 and 388 ms startup tasks, with stage creation and Three.js work prominent. A separate production trace also recorded 971 and 473 ms startup tasks. The first still and early guide route are useful while loading. A busy main thread can still delay input. The first diagnostic trip had five long tasks. The sustained run had zero reported long tasks and eight intervals over 40 ms.
- **Investigation.** At a 1 ms sample interval, stage creation had 428 direct samples. Noise generation, skiff work and garbage collection were visible. WebGL instrumentation counted 38 compile calls, 19 links, 57 status queries (3.2 ms total JS time), 174 buffer uploads (4.7 ms) and 13 texture uploads (about 0.3 ms). Driver and asynchronous GPU work are outside these timings. Local harbor, dive and catch imports each took roughly 3 ms on that trace. A 72 ms task followed the harbor import. Neither temporal proximity nor GC samples establish the cause of the earlier outlier.

**Transfer passed.** Fresh Chrome contexts, 1440 × 900, loopback with compression, navigation plus resource transferSize including browser-estimated headers. Initial live 447,813 bytes against a 1,500,000-byte target. After the sampled chapter landings it was 512,809 bytes. Stills started at 246,247 bytes and reached 1,986,693 after visiting the 12 sampled views. The reader started at 162,084 bytes and reached 351,820 including all six illustrations and 15 topics against a 500,000-byte target. The package’s total disk footprint is separate from first visit traffic.

## Responsive design and accessibility

**Passed the checks below. Overall accessibility is partially verified.** [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) is the target. This review is not a certification.

- Reviewed 1440 × 900, 1920 × 1080, 1366 × 768, 390 × 844, 320 × 568, 768 × 1024 and 844 × 390. The [gallery](../../phase-6-review/index.html) includes 12 live and 12 still landings per size, 30 full reading pages, five camera marks and the narrow chapter menu. Phone captures are emulations. Portrait deliberately crops the marlin but retains its head, line and upper fin. Moonlight retains the silhouette, line and boat. The 16:9 layouts kept headings, actions and the concluding links in view.
- Inspected framing, wake, waterline, crew and catch, title placement and closing credit links. No blocking clipping, missing composition or abrupt numerical camera jump was found in the reviewed samples. Camera continuity was checked at the chapter seams. Brief transitions, moving highlights and projector blacks need human review in the room.
- Across the 168 sampled chapter states the visible main controls had no overlapping or offscreen rectangles, horizontal overflow or targets below 24 × 24 CSS px. The 320 px dialog controls measured at least 51 × 44. The reader uses a 66ch text measure, 18 px desktop and 17 px narrow body copy at default size. Doubling the root font size across all articles found no tested overflow or colliding header actions. This checks document text resizing. It does not substitute for every browser zoom and device text setting.
- Manual inspection covered language, unique page and topic titles, article headings, native links and buttons, aria-current and pressed states, the polite iceberg explanation, descriptive chapter alternatives, decorative reader images, diagram equivalents and plain HTML. The reader’s enhanced skip link focused the active article beneath the header. The voyage has a direct Read link and a native chapter dialog. Keyboard focus entered the dialog, stayed out of background controls on tabbing and returned on Escape. Tab and Enter reached motif headings, guide links and the iceberg. No-script access uses native topic links and headings. Exact cinematic restoration and the dynamic skip link require JavaScript.
- Corrected Stills and Sound names after the first scan. Chrome with axe-core 4.14.1 reported zero violations in 29 final scans across the guide, mobile Topics and iceberg, menu, entrance and still chapters. Automated color checks still required review. Examined paper/ink and selected control states, contrasting underlines and markers, and 3 px focus outlines on reader and cinematic controls. A separate screening compared computed foreground colors against the 99th percentile backdrop luminance within text rectangles on captured landings. No sampled light text fell below 4.5:1 for ordinary text or 3:1 for large text by that estimate. It excludes the solid Begin button, transient fades and individual moving pixels. It cannot prove every possible contrast state.
- No screen reader, touch hardware, physical projector or real Apple platform was verified. Pay particular attention to the darkest scene and to control contrast over water at different viewing angles.

## Distribution and academic boundaries

The [academic record](../ACADEMIC.md) separates the 1952 publication from the [specific digital edition](https://www.fadedpage.com/showbook.php?pid=20141070). No assigned classroom edition is known. Analysis uses selected passages, paraphrase and explicit group interpretations. No invented page numbers or official jury rationale. The classroom PDF and full novella are excluded. Cite the records directly, keep restricted material out of the build and do not circulate the local QA folder.

- **Included notices.** Three.js MIT terms travel with the two minified files in vendor/three-LICENSE.txt. The Cormorant Garamond and Geist files retain their separate copyright and SIL OFL notices in fonts/. See the [OFL guidance](https://openfontlicense.org/ofl-faq/). The procedural sea, geometry, sound, original SVG and renderer-derived posters use no copied Liberty source, film frames, commercial recording or classroom slide artwork.
- **Manual rights review before public distribution.** The AI-assisted visualization draws from a literary narrative and its characters. Original models and attribution do not themselves establish adaptation permission. Confirm the applicable territory, underlying work, intended educational use, any necessary permissions, group consent to named credits and institutional AI disclosure rules. A Canadian e-book listing does not settle worldwide rights. Review the [Philippine copyright guidance](https://www.ipophil.gov.ph/help-and-support/copyright/), [US derivative works guidance](https://www.copyright.gov/circs/circ14.pdf), [fair use factors](https://www.copyright.gov/fair-use/) and [AI authorship guidance](https://www.copyright.gov/newsnet/2025/1060.html) where applicable. Consider the educational and critical purpose, creative source, amount and importance used and market impact. Record human contributions and obtain advice if the basis for public use is unclear. No legal clearance is claimed.

## Group checklist · manual review

1. **Classroom.** Connect the actual projector at 1920 × 1080 or 1366 × 768. Check the back row for title, citations and arrow visibility, especially the moonlit struggle. Try 200% browser zoom in the guide. Have Stills and the local guide ready. Check the local server before class.
2. **Rehearse.** Start with the Pulitzer introduction. Open the award record, distinguish the 1954 Nobel, then show the struggle, secured marlin, sharks, skeleton and return in order. Use the iceberg, a motif link and the conclusion. Confirm all five names. Have someone open the 11 challenged records normally on the classroom network. Respect any access restrictions.
3. **Devices.** On real Android Chrome and iPhone Safari, plus a Mac or iPad if available, open an approved local copy. Loopback points to the device itself. Use an authorized test host or a local server on that device. Rotate mid-scene, scroll both ways, test browser chrome and safe areas, audio on a tap, silent reading, reduced motion, guide return, reload and replay. Check for heat or slowdowns over five minutes.
4. **Performance.** Log device, GPU, browser, refresh setting and quality. On the agreed 60 Hz computer capture three 30 s round trips and a five-minute run with browser performance tools. Check median ≥55 FPS and p95 ≤25 ms. On a physical phone aim for about 30 FPS. Record frame stalls separately from startup. Retry on Lean or Stills if needed.
5. **Accessibility and clearance.** Tab through the menu and guide. Try NVDA or VoiceOver for heading order, pressed states, citations, skip, dialog focus and the three iceberg meanings. Check without scripting. Record issues and resolve rights and academic questions before publishing. Seek explicit Phase 6C authorization separately.

## Repeating the QA

Run npm test in open-sea. With a Playwright Chromium browser, call checkJourney(page) from tests/browser.mjs on the development server, checkReader(browser, base) from tests/reader-browser.mjs on both servers and checkLoading(browser, base) from tests/loading.mjs on the static server. Supply a trailing slash. Loading tests use Chrome DevTools Protocol. The QA dependencies and evidence remain outside the repository.

The local phase-6-review directory preserves checks.cjs, cross.cjs, focus.cjs, visual.cjs, contrast.py, axe.cjs, package.cjs, perf.cjs, profile.cjs and their evidence. The diagnostics require the development server. The independent static harness serves only dist. Browser binaries, challenge pages or session details, profiles and local logs do not belong in a public artifact.

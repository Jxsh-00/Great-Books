# Production notes · Phase 6A–6B

Use the [release guide](RELEASE.md) for current architecture, tests, access limits, hosting settings and the presentation checklist. [README](README.md) contains local startup commands. The chapter-to-topic table below still applies. The following milestone records preserve previous measurements and code paths. The early entry script now replaces the old return module. Production has no review API or asset study selector.

## Archived Phase 5B · Academic integration

[Reader](http://127.0.0.1:8744/reader.html#t0) · [Matrix and sources](../ACADEMIC.md) · [Rendered evidence](../../phase-5b-review/index.html) · [Inventory](ASSETS.md)

The reader is a separate HTML document. Its stylesheet uses native fragment targets, including targets inside an article. Without selector support all articles can be read in order. The content remains in HTML. The script in src/reader.js adds a skip link, current topic, title and scene buttons for the iceberg. The motif index works by fragment navigation. src/return.js restores a validated chapter, fraction, quality and opt-in audio. No renderer is imported by the guide. The cinematic code changes are limited to labels, reading destinations and a direct Credits link. A shorter return label keeps the sticky header usable when space is limited.

| Chapter | Reading address and purpose |
|---|---|
| 01 Prologue | #t0 award terms and original interpretation |
| 02 Hemingway’s Cuba | #t10 life and fishing, followed by #t11 context |
| 03 Eighty-four days | #t1 relationships and setting |
| 04 Departure | #t2 whole plot in scene order |
| 05 Open sea | #t4 isolation, scale and recurring wishes |
| 06 The encounter | #t3 kinship with prey and narrative perspective |
| 07 The struggle | #t4 endurance and pride |
| 08 Loss to the sharks | #t5 meaning of the skeleton |
| 09 Return | #t5 return, mast and Manolin |
| 10 Reflection | #t7 present relevance, direct #t8 conclusion, #t9 Works Cited, #about credits |

## Local verification · 14 December 2026

Run `npm.cmd test` here. With the local server running, use the existing Playwright Chromium installation outside the site. Pass a fresh page to `checkJourney(page)` from tests/browser.mjs and its browser to `checkReader(browser)` from tests/reader-browser.mjs. No test runner dependencies are shipped.

- 15 Node tests passed. The existing browser journey passed live and still traversal, 40 rapid jumps, replay, history, refresh, deep-link precision, guide return, sound preference, orientation, quality, reduced motion and context recovery.
- The reader browser test passed 15 direct destinations, all 90 internal source links including the edition note, all ten live chapter links at fraction 0.56273 and Lean, credits round trip, three iceberg states, five keyboard motif jumps, mobile keyboard contents, Back/Forward and refresh, failed Three.js load and the 15-topic no-script path. A preliminary immediate-click run showed a prologue fraction mismatch. The regression now waits for the requested chapter position and document load before checking the return URL. A separate series of 15 additional returns across five sizes passed, including enlarged headers. Retest during Phase 6 with slow loading.
- 150 layout cases combined 15 sections, five Chromium viewports (1440 × 900, 390 × 844, 320 × 568, 768 × 1024, 844 × 390) and 100% or 200% root text. Checked viewport overflow, article visibility, heading position, header collisions and selected element widths. Captured both primary layouts for every section, plus reflection credits and five camera markers (final at 99.999% to stay inside the chapter).
- The design detector reported palette pairings across both halves of the iceberg. Verified 120 label and caption placements across three states and ten viewport/scale combinations. The dark labels sit on the pale upper field, and the lower labels use light ink on dark water. The stacked view puts both on navy. Retained the approved ivory, Geist and compact display leads, with separate body line spacing. This is targeted verification. Physical devices, projection, assistive technology, extended load tests, network challenges and final editorial acceptance remain for Phase 6.

### Reader transfer

Fresh Chromium contexts on the loopback gzip server. Sum of navigation and resource transferSize, including transfer overhead and local fonts. No third-party requests until an external source link is followed.

| Entry | Bytes |
|---|---:|
| Pulitzer entry at desktop or phone width | 167,010 |
| Pulitzer entry, scripts disabled at 320 px | 159,428 |
| Direct themes link | 215,186 |
| Direct Iceberg Theory or Works Cited | 167,010 |
| All 15 topics in one document | 356,746 |

The browser can request the default dawn image before resolving a fragment. The complete journey through the reader is below 500,000 bytes even with the six original reader exports. No new benchmark of sustained cinematic frame rate was made in this phase.

---

# Phase 5A · Integrated voyage

[Launch](http://127.0.0.1:8744/) · [Reading guide](http://127.0.0.1:8744/reader.html#t0) · [Local evidence](../../phase-5a-review/index.html) · [Academic requirements](../ACADEMIC.md)

## Integration

- The default route is one sticky stage. One animation scheduler samples native scroll. The independent elapsed clock drives water, rowing, fish, shadows and particle motion. Stable fragment URLs such as [#encounter/0.76342](http://127.0.0.1:8744/#encounter/0.76342) restore local fractions. Use the chapter name alone for the directed landing. The viewport-height weights in src/journey.js total 17.17. Each chapter has its own transition window. The sea’s five camera poses remain available. The final horizon stays until deliberate navigation.
- src/controls.js owns chapter links, camera marks, history, focus, guide URLs and ending actions. In-document jumps push history. Scroll updates replace the current location when settled. The guide carries chapter, fraction, quality and opt-in audio. Browser autoplay rules may defer resumed sound until interaction. Audio is one filtered noise bed with smoothly varying gain and cutoff. No recorded harbor or music track.
- src/app.js controls loading, quality, visibility, audio and a single requestAnimationFrame loop. src/stage.js holds one Three.js renderer. Only three optional slots exist. Harbor is requested after the opening render, dive on approach to 06 and catch late in 07. Direct jumps request only relevant slots. Pending imports share a key and late results are ignored when unwanted. Pending downloads are not aborted. A missing required group shows its poster. On rendering errors the guide and stills remain usable.
- One allocation per optional group is retained after first use for reverse travel. Hiding changes drawing only. The retained approach fixed a brief fallback when backing out of Reflection. Stills and reduced motion dispose optional groups, retaining the shared core for resume. Full stage disposal releases shared resources on non-cached exit or context rebuild. Hidden tabs and the open menu suspend updates. Browser history cache retains a suspended document.
- Use `?study=sea`, `?study=harbor`, `?study=dive&at=1`, `?study=light&at=.5`, `?study=return&at=1` for isolated checks. Append `?review&time=1.6` before a chapter hash to freeze simulation. Use `?review` for timing. On a live review page window.seaReview exposes stats, geometryBytes and the still exporter. Keep original root files, archived evidence and phase checkpoints intact.

## Measurement record

Windows Chromium via Playwright, ANGLE D3D11 NVIDIA GeForce RTX 5050 Laptop GPU, approximately 144 Hz. Fresh context per timing run, 1.2 s warm-up, linear scroll from start to end and back. Browser animation frame intervals include stalls and measure cadence, not GPU timer queries. The Phase 4 AMD 780M results below used a different machine and refresh rate. The agreed 60 Hz device and a physical phone still require validation.

| Run | Median / mean FPS | p95 / worst ms | Cold / complete bytes |
|---|---:|---:|---:|
| Desktop High 1440 × 900, 8 s | 144.93 / 141.62 | 7.1 / 55.6 | 446,338 / 451,256 |
| Desktop Lean, 8 s | 144.93 / 142.12 | 7.1 / 35.3 | 446,338 / 451,256 |
| Phone emulation High, 390 × 844 DPR 3, 8 s | 144.93 / 141.62 | 7.1 / 48.5 | 379,778 / 384,696 |
| High, ten 2.1 s stress trips | 144.93 / 142.43 | 7.1 / 76.4 | 446,338 / 451,256 |
| High, three consecutive 20 s trips | 142.86 / 135.59 | 8.1 / 350.8 | 446,338 / 451,256 |

One minute is a longer sample, not a five-minute thermal test. The worst interval indicates a real hitch in the sample. No claim about its cause. Cold reader transfer with scripting off measured 120,827 bytes. After the final contrast and study-link patch, a fresh transfer check measured 127,192 B for the script-enabled reader, 446,364 / 451,282 B for desktop entry / full journey and 379,804 / 384,722 B for the corresponding emulated phone. The timing table and recording precede that small patch. Transfer is browser navigation plus resources including header estimates. Complete means live travel on the default route, excluding guide visits, static variants, recordings and debug captures. Opening includes the adjacent harbor. In the desktop High traversal these were the incremental transfers and maximum main-pass counts within each chapter, including transitions.

| Chapter | Additional B | Calls | Triangles |
|---|---:|---:|---:|
| 01 Prologue | 446,338 | 39 | 444,246 |
| 02 Cuba | 0 | 38 | 444,054 |
| 03 Days | 0 | 38 | 444,054 |
| 04 Departure | 0 | 38 | 444,054 |
| 05 Open sea | 3,641 | 32 | 385,402 |
| 06 Encounter | 0 | 23 | 376,682 |
| 07 Struggle | 1,277 | 23 | 376,682 |
| 08 Loss | 0 | 24 | 407,086 |
| 09 Return | 0 | 30 | 441,026 |
| 10 Reflection | 0 | 30 | 441,026 |

- Ten stress trips ended with 48 resident geometries, six High textures and three optional groups each time. Unique geometry typed arrays totaled 14,489,752 B High and 10,992,664 B Lean. Five maps with mipmaps about 2.67 MiB. High adds 4 MiB shadow color and an estimated 2–4 MiB depth, about 8.7–10.7 MiB in total excluding browser buffers, poster decode and driver overhead. No physical GPU memory counter was available.
- 12 Node tests using npm test. Pass a Playwright Page to checkJourney in tests/browser.mjs for all ten chapter links, rapid jumps, retained canvas and document, history, refresh, guide and audio state, exact fraction, orientation, quality, static and context recovery. Playwright is an external test harness. No dependency was added.
- Live checks at 1440 × 900, 390 × 844, 320 × 568, 768 × 1024, 844 × 390 covered all landings plus 261 positions each through both directions. No measured essential control collisions or horizontal overflow. Chromium reported a single scheduled loop and zero after settling in Stills. No-script guide and source links, reduced motion, denied WebGL, failed Three, optional module and shader failures, delayed loading and recovered context checked. The final static-pose background sample at 50 chapter landings reached minimum ratios of 3.58∶1 large and 5.28∶1 regular after darkening highlights in Loss. This excludes the ivory entrance button, icons, transitions and changing light. This does not certify full accessibility or every moving highlight.
- The dive uses a textured water veil. The marlin catch, passing shark shadows and ribs use a stylized transition. The return uses a different camera, lighting and posture. No physical line simulation or detailed Manolin model. The guide carries the full sequence. The harbor is an imagined waterfront. Use the source and verification plan in ACADEMIC.md before final academic sign-off.

---

# Archived Phase 4 · Reusable production studies

[Run locally](README.md) · [Asset inventory and provenance](ASSETS.md) · [Comparison gallery](../../phase-4-review/index.html) · [Approved design notes](../../phase-3a/DESIGN.md)

The approved visual references are in GBOOKS/phase-3a/screens. Preserve their type, warm ivory, dark blue, gold accents and reserved title areas. Use one thought and a guide link over a shot. Keep the reader suitable for projection and individual study. The approved technical restore point is **a17e491** on feat/open-sea-prototype. Inspect it with `git show a17e491:open-sea/src/stage.js`. Its [evidence](../../phase-3b-review/rowing/index.html) is separate from current captures. Keep the original root site intact.

## Scene contract

- [Open sea](http://127.0.0.1:8744/) remains the default. The 0% camera is now 3.15 m, 11°, 30° vertical FOV wide and 3.4 m, 16°, 45° portrait before aspect adjustments. The four later poses are preserved. The closer shot exposes repairs, grain and a more tapered stern. Stroke timing varies around a 4.1 s cycle. The existing arm solve and shared wave sampler remain authoritative. Hands and elbows are stylized and the back is the preferred angle.
- `app.js` maps native scroll to progress, routes deep links and owns the animation clock. `studies.js` maps route, fraction and aspect to pose, visibility, lighting and guide context. `stage.js` owns the one canvas, WebGL2 renderer, scene, camera, quality and disposal. Optional ES modules install once per document, receive the shared uniforms and return an update function. No second renderer, framebuffer capture or live external asset service. Changing the review URL reloads the page. Within a study the transition runs in that single stage.
- [Harbor](http://127.0.0.1:8744/?study=harbor) recedes into the sea’s 25% pose. [Return](http://127.0.0.1:8744/?study=return&at=1) traverses the same path with dusk color and lamps. The quay moves relative to the centered boat. This is a framing test. It does not simulate a boat turning or derive motion from rowing force. Repeated façades, angular shoreline and approximate reflections are blockout limits. The village is imagined, without historical authentication.
- [Dive](http://127.0.0.1:8744/?study=dive&at=1) starts at the sea’s 50% pose. A blue veil peaks at 43% and masks a change from the surface group to the submerged group. The lower camera follows the line down to the fish. Rays, ripples and depth coloration are procedural approximations. The line is attached to the fish, with no tension solver or optical refraction. Review fin shape and anatomy before final production. [Light](http://127.0.0.1:8744/?study=light&at=.5) takes a locked side view through daylight, sunset at 50% and moonlight at 100%. Direction and color interpolate artistically.
- Reverse scroll retraces shot state. Waves, stroke, shoal and tail remain on elapsed time. For pixel comparisons freeze time with `&review&time=1.6` on a query URL. Refresh WebPs using the README export method. Static studies use representative keyframes, with the sea image as the initial plain HTML fallback. The small modules add a second poster request on study entry. Reduced motion and explicit Stills skip live initialization. Losing the context restores the poster, and restoration rebuilds the stage.

## Chapter and academic map

These are production requirements. Only 05 has the approved working prototype. The tests above cover individual transitions. Review the [ten original compositions](../../phase-3a/review.html#sequence) for each crop.

| Chapter | Shot to produce | Reading entry and purpose |
|---|---|---|
| 01 Prologue | Low dawn, title and prize above the skiff | t0 · Pulitzer introduction and 1953 Fiction recognition |
| 02 Cuba | Working harbor with lamps, posts and shaded right side | t0 · Ernest Hemingway, publication, historical and social setting |
| 03 Eighty-four days | Weathered planks, coil and signs of work | t1 · Santiago, Manolin and the village |
| 04 Departure | Framed between posts toward open water | t2 · Summary and choice to go farther |
| 05 Open sea | Stern to overhead, one trace of wake | t4 · Isolation, work and recurring motifs |
| 06 Encounter | Follow the line, retain bill and eye on phones | t3 · Literary analysis, rivalry and respect |
| 07 Struggle | Side light to moonlight, hold the skiff low | t4 and t6 · Endurance and literary conventions |
| 08 Loss | Starboard view, shadows and a dissolving crest | t5 · Symbols and what remains |
| 09 Return | Quay lamps and an exhausted return, skeleton detail | t5 and t1 · Loss and care |
| 10 Reflection | Quiet horizon, replay and guide exits | t7–t9 · Contemporary relevance, conclusion and sources |

[Reader](http://127.0.0.1:8744/reader.html#t0) uses ten HTML articles. The first groups award, author and setting to preserve existing links. Source notes point to t9. The Pulitzer record identifies the 1953 Fiction winner. The 1954 Nobel recognizes Hemingway separately. Reference 5 uses the Phase 1 verified journal, *English Studies* 105 (7), 1157–1174, 2024, DOI 10.1080/0013838X.2024.2408082. Treat questions as interpretations. The classroom presentation, assigned edition, page evidence, required citation style and final teaching emphasis are pending. Reconcile the professor’s slides and assigned text before adding direct quotations or page citations. Check classroom access to external links. A visit from a live shot carries the study, fraction and quality through all fragments. The guide works without WebGL or scripts.

## Verification · 14 December 2026

Playwright Chromium on Windows, ANGLE D3D11 AMD Radeon 780M. One cold context per row. After live startup and 850 ms of warm-up, drive one 8 s cosine scroll from 0 to 100% and back. Use requestAnimationFrame samples from `seaReview`, navigation plus resource transfer with headers, and the main pass from renderer.info. These are short browser cadence tests. DPR 3 emulation uses the desktop GPU. High uses 1440 × 900 or 644 × 1393 drawing buffers. Lean desktop uses 1152 × 720.

| Study at entry | Cold bytes | Median / mean FPS | p95 ms | Calls and triangles at selected marks |
|---|---:|---:|---:|---|
| Phase 3B sea High | 550,938 | 59.88 / 59.54 | 17.4 | 27 and 373,144 at stern |
| Phase 4 sea High | 566,246 | 59.88 / 59.90 | 17.2 | 28 and 380,026 at stern, 32 and 385,402 at 50% |
| Sea Lean | 566,246 | 59.88 / 59.90 | 17.2 | 28 and 207,994 at stern |
| Harbor High | 766,002 | 59.88 / 59.90 | 17.1 | 38 and 441,422 at quay |
| Return High | 832,564 | 59.88 / 59.78 | 17.2 | 39 and 441,614 at quay |
| Dive High | 769,408 | 59.88 / 59.90 | 17.1 | 6 and 26,380 submerged, 1,800 points and 2 line segments |
| Light High | 828,700 | 59.88 / 59.91 | 17.1 | 32 and 385,402 |
| Phase 3B emulated sea High | 384,544 | 59.88 / 59.91 | 17.4 | 390 × 844 viewport |
| Emulated sea High | 396,160 | 59.88 / 59.90 | 17.2 | 28 and 380,026 at stern |
| Emulated harbor High | 483,486 | 59.88 / 59.91 | 17.2 | 38 and 441,422 at quay |
| Emulated dive High | 478,604 | 59.88 / 59.90 | 17.1 | 32 and 385,402 above water |

The initial sea grew 15,308 B desktop and 11,616 B emulated. The five generated RGBA8 textures still need about 2.67 MiB with mipmaps. High adds the existing 1024² shadow target, roughly 4 MiB color plus depth storage. Lean omits it. No new scene texture maps. These are allocation estimates excluding backbuffers, multisampling and driver overhead. After ten 0–100% round trips on each route, geometry and texture counts matched the first complete traversal. Hidden groups stay resident until disposal.

- **Automated** · Run `npm.cmd test` from open-sea. Eight tests cover camera bounds, wave clearance at sampled points, joint closure for three minutes, valid mesh data, backward traversal, matching sea endpoints and stable reader targets.
- **Browser** · Checked 125 route/marker/viewport combinations at 1440 × 900, 390 × 844, 320 × 568, 768 × 1024 and 844 × 390. No measured navigation overlaps, sub-44px primary targets or horizontal overflow. Adjusted overlays after sampling text backgrounds. Lowest sampled ratios across checked fixed marks after corrections were 3.50 for large type and 4.98 for regular text. Excludes animated highlights, icons and fades. No full accessibility audit.
- **Resilience** · All ten guide targets fit at all five sizes. Cold guide transfer about 119 kB. All five routes retained 75% and Lean through References, rotation and a still toggle. Open sea reached References with JS disabled, WebGL unavailable, Three blocked, broken shader, model exception, motion preference changes, context loss, delayed import and manual Stills. Four study endpoints paused behind the menu, showed their respective phone poster on simulated context loss and returned to live rendering after restoration.
- **Acceptance** · Keep reader under 500 kB and first live entry under 1.5 MB. Target median ≥55 FPS and p95 ≤25 ms on 60 Hz desktop, ≥30 FPS and ≤50 ms on an agreed mid-range phone. Require keyboard and reduced-motion paths, guide access on failure, stable resources, intact silhouette, level horizon and readable copy. Repeat three 30 s passes and a five-minute thermal test on target devices. Physical phone, projector, Safari and assistive technology checks remain open.

## After approval

1. Review the actual frames, choose character and marlin detail, confirm rowing reference and decide whether to replace the blue fade with refraction. Agree on target hardware and teaching inputs.
2. Wire a single continuous chapter controller with adjacent asset loading and release. Prove 04–06 in both directions with existing pose boundaries, posters and guide restoration.
3. Finish the shared waterfront and props for 01–04 and 09. Build the distinct return composition, then time 07–08 and finish 10. Check the silhouette and lighting at every cut.
4. Reconcile all guide topics against class materials, then run the acceptance matrix. Publishing requires separate authorization.

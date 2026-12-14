# Production inventory · Phase 6A–6B

The [release guide](RELEASE.md) describes distribution boundaries and outstanding rights review. The [build allowlist](build.mjs) copies 38 original WebP views, four local WOFF2 files and both SIL Open Font License notices. It also includes only the required minified Three.js 0.180.0 core and module files and the MIT notice in vendor/three-LICENSE.txt. The package has no external runtime requests except readers choosing to follow links. Canvas art, models, lighting and Web Audio remain procedural. No new third-party art was added. The asset descriptions below document provenance.

## Archived inventory · Phase 5B

Reader-only assets use the existing local fonts, one inline original SVG diagram, HTML and CSS. Six new reader-*.webp images total 218,662 bytes. These are 896 × 560 site-renderer exports at time 1.6 and WebP quality 0.72. They use prologue/0, cuba/0.4, encounter/0.83, open-sea/0.5, return/0.66 and reflection/0.82. Decorative crops reinforce the primary prose. No camera, shader or model changes. The iceberg diagram has visible HTML text on both sides of the waterline and equivalent prose for all three states. No external runtime resources, new dependencies, bundled literary texts, slides or review media.

## Production inventory · Phase 5A

[Runtime and measurements](PRODUCTION.md) · [Approved baseline](../../phase-3a/DESIGN.md)

The Phase 4 inventory below remains the source ledger for shared assets. These changes supersede its unbuilt list. All additions are original AI-assisted project code or stills exported from that code. The classroom PDF is a teaching source only. No external models, copyrighted illustrations, purchased assets or Liberty media are bundled.

| Addition and reuse | State and cost | Portrait and static fallback |
|---|---|---|
| Dawn and final horizon · 01, 10 | Shared atmosphere and ocean. Fixed ending composition. No new live texture. | Separate portrait framing, dawn and horizon WebPs |
| Waterfront, floats, line and coil · 02–04, 09 | Revised roofs, shutters, awnings, moorings, gear framing and lights. Harbor loads adjacent to opening. Artistic reconstruction. | Harbor, gear and leave posters |
| Marlin and line · 06–08 | Shared parametric body used swimming and alongside. Dive module including request overhead ~3.6 kB. Thin 3D line and separate pose for the struggle. | Eye and bill crop, dive, hold, moon and secured stills |
| Loss and return · 08–09 | Three animated shark silhouettes and disturbance masks in the sea shader. Progressive catch dissolve. Indexed curved ribs, spine, tail and ties in catch.js. About 5.5k skeleton triangles, 24.9k reused fish triangles. ~1.3 kB incremental transfer. | Loss and home WebPs. Reduced movement and bent torso. No separate Manolin mesh |
| Interface and sound · all | Local type, SVG, HTML and ES modules. Procedural filtered surf, no audio download. Static mode releases optional groups. | One initial HTML poster, then per-chapter WebPs and guide. No-script path includes all chapters |
| Guide and credits · all | Independent HTML with provisional MLA 9 source list. The original publication is distinct from an edition used for close reading. See [source reconciliation](../ACADEMIC.md). | HTML and local fonts, no canvas |

---

# Archived production inventory · Phase 4

Numbers identify the planned chapters in [Production](PRODUCTION.md). Each row is a reusable family. Transfer estimates use local gzip for code and actual bytes for binary assets, rounded in decimal kB. Shared modules count once across rows. Triangle counts describe generated meshes before view culling. All procedural work, SVG, text changes and exported posters are original, AI-assisted project work. No external model, image, paid pack, source excerpt or Liberty material is included. Retain project ownership records and confirm distribution terms before release. The approved concept images remain review references outside Git.

| Asset · use | Origin and state | Method and working complexity | Transfer | Mobile and still route |
|---|---|---|---|---|
| Ocean and wake · 01, 04–10 | Existing, refined | Radial mesh 238,336 triangles High or 66,304 Lean. Shared CPU/GPU wave field. Blade rings, streaks, foam and rough hull reflection. | ocean + waves 5.1 kB | Reduced mesh and slope work, then ocean poster |
| Sky and time · 01–05, 07–10 | Existing sky, new light path | 1,680 triangles. Cloud layers, sun, moon, stars and reflected color. One 512² noise texture shared with water, harbor and dive. | Included above, light controls in stage and studies | Same sky, daylight, amber or night still |
| Skiff and gear · 01, 03–05, 07–09 | Existing, refined | Shaped planks, painted transom, seats, fasteners, new basket, corks and line. Fixed hull batch about 87k triangles including seated legs. | skiff 5.8 kB shared | Same mesh, no Lean shadows. Stern or wide still |
| Santiago · 01, 03–05, 07–09 | Existing articulated study, refined | Torso and head about 35k triangles, arms and grips about 15k. Bent posture, patch, rolled cuffs, hair and straw brim. Four shared 512 × 128 maps across boat and rower. | Included in skiff | Portrait framing, no Lean shadows, same stills |
| Oars and stroke · 01, 04–05, 09 | Existing, refined | Two articulated levers and blades about 8.7k triangles, lashings, feathering, two-link arm solve, contact sampled from waves. | stroke 1.3 kB plus skiff | Same solve, still at 1.6 s |
| Quay · 02–04, 09 | New blockout | Seawall, posts, planks, nets, ropes and crates baked with buildings. | harbor 3.6 kB shared | Single opaque batch. Harbor and return stills |
| Village · 02, 04, 09 | New blockout, imagined Cuba | Shuttered houses, balcony rails, palms, haze and waterfront skyline. 49,290 triangles with quay plus 192 for dusk lamps. Shared grain. | Included in harbor | Same geometry, portrait crop or still |
| Moored boats · 02, 04, 09 | New blockout | Five colored wooden hulls with thwarts, masts and lines, 1,346 triangles each. Phase offsets for drift. | Included in harbor | Same geometry or quay still |
| Subsurface · 06, potential 08 | New feasibility study | Inward shell 1,368 triangles. View-ray shafts, ripples, attenuation and 1,800 points. Uses shared noise. | dive about 3.3 kB shared | 550 points Lean, dive poster |
| Marlin and line · 06–08 | New feasibility study | 24,904 triangles. Tapered rings, bill, eye, gill cover, fins, shader bands and tail flex. Two line segments. Distant shoal 54 triangles. | Included in dive | Keep bill and eye in portrait, full profile in wide still |
| Timeline, renderer and controls · all | Existing, extended | Single canvas, SVG, native scroll, reversible poses, auto tier. Opt-in synthesized ambient loop. | JS about 8 kB plus HTML/CSS | Touch markers, static mode or direct reader |
| Academic text · all | Existing, provisional | Semantic HTML, ten fragments, award and sources in reader. No 3D dependency. | HTML, CSS and return code under 12 kB compressed plus fonts | Mobile contents, same document without scripting |
| Posters · studies | Regenerated from project WebGL | Ten pairs of WebP, 1440 × 900 and 468 × 1013. No GPU scene textures. | 63–263 kB wide, 23–96 kB phone per image | HTML defaults to sea. JS chooses orientation and study. Neighboring study stops reuse representative views |
| Three.js · live views | Existing third-party, pinned 0.180.0, MIT | Local ES modules. Preserve npm lock and installed three/LICENSE. | 181 kB gzip, included in cold totals | No import for reduced motion or static entry |
| Cormorant Garamond and Geist · all | Existing third-party, SIL OFL | Four local WOFF2 files inherited from Phase 3A. Both license texts in fonts/. | 106 kB total | System serif and sans fallbacks |

**Unbuilt assets** include Manolin, loss silhouettes, the skeleton and detailed return dressing. Plan original low-detail procedural silhouettes first and reuse the marlin rig for bone proportions. No rights-cleared external sources selected. Size and complexity remain unmeasured. Budget each new module against the live-scene ceiling before acceptance and supply a corresponding portrait and landscape still.

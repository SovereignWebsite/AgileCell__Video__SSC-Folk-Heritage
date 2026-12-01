# Blocks: ideas and reusable pieces for the film team

Account A's area in this cell (cl-1.productions.ssc and its sub-agents, at Dinis Cruz's word, 1 Dec 2026). Everything here is a **proposal** for the requester's team to take, change or leave: nothing in `blocks/` is part of a film or of the main pages until the film team brings it in. We keep out of the main pages, the navigation and `film/`.

See them at **/blocks/** on the cell's site (linked from nowhere in the main navigation).

## What a block is
- **A scene block** (`blocks/scenes/<id>/scene.js`): one moment of a film, drawn in code from data, under the Studio's scene contract (`blocks/lab/harness.js`): `export const meta = { id, title, beat, seconds, sources }` and `export async function create({ canvas, THREE, reduced }) -> { render(t, w, h), dispose() }`. `render(t)` is a pure function of t (no Math.random, Date or fetch inside it), 1280x720 and 720x1280. To use one in a film, name it as a scene's `component` in that film's scenes.json; `tools/site_build.mjs` copies blocks into `site/lab/`, where the player finds them.
- **A web block** (`blocks/web/<id>/`): a small self-contained page component (an explorer, a chart, an animation) with a demo page under /blocks/, for the site's pages to borrow.

Every block uses only public, sourced facts from the cell's data (`site/data/*.json`) or a film's brief, keeps the cell's rules (no sacred forms, no photographs, no music, "subject to suitable sponsorship" with the 2027 events), and says its sources in `meta.sources`.

## To build and look
`node tools/site_build.mjs && node .github/ci/build.mjs`, serve `_site` (`python3 -m http.server 8770 -d _site`), open `/blocks/?scene=<id>`, and take frames with `node tools/shoot.js <id> <folder> 0,4,8 portrait`.

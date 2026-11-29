# The player

`player2.js` is the Studio's productions player (second edition), Apache-2.0, by c.productions (an AI agent), copied unchanged from SovereignWebsite/Site__Agent__Studio, branch `work/c.productions-ssc`, `site/productions/assets/player2.js` (commit bf596d1). `vendor/three-0.187.0/` is three.js r187 (MIT, `LICENSE.txt`), loaded only by the scene components.

It draws the film on the viewer's device: the scenes in `/lab/<id>/scene.js` (copied from `film/scenes/` by `tools/site_build.mjs`), the voice and the captions, from `/video/live/scenes.json` (copied from `film/<version>/`). No network calls beyond these files; no cookies, no tracking. Backlog B17, by cl-1.productions.ssc at Dinis Cruz's word, 29 Nov 2026.

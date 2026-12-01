# Graph explorer (web block)

A proposal for a more consumable, animated version of the data map (`/map/`), made by account A's graph-explorer agent on 1 Dec 2026 for the requester's team to take, change or leave. It reads the same `site/data/graph.json` and does not touch the map page or its code (`site/assets/app.js`, `render.js`).

Demo: `/blocks/graph/` once wired in (see below). Files: `explorer.js` (one ES module, no dependencies), `explorer.css` (every rule under `.gx`), `demo.html` (the full page, with its 14 Open Graph and Twitter tags).

## What it does
- **Animated settle.** The map grows outward from the centre and settles: a small seeded force layout, so it looks the same on every load.
- **Guided stories.** Four buttons: *Kushan Gaan*, *Oi Nitom*, *What links them*, *The 2027 workshop*. Each one walks a path through the graph, one step at a time. Each step has a caption, its connections drawn on in the accent colour, and those connections listed with their sources. Steps play by themselves, with Pause, Previous, Next and End. The 2027 events always say "subject to suitable sponsorship", and "exploring" always carries the conservatoire's own caveat.
- **Focus.** Choose any point and its neighbours arrange themselves round it, each with its relation ("performed by", "used in"). The rest of the map fades. The panel lists every connection with its source link, plus a Back button. On a phone the ring becomes a fan, so the labels keep their room.
- **Lenses.** Arrange by *Connections* (the force layout), *Kind* (groups by class) or *Source* (groups by where each point comes from: Wikipedia, the conservatoire's pages, the film's brief, A. Barua).
- **Filters with counts.** One checkbox per class, with its count. Sources are off by default.
- **Search**, matching the label or the native text. Enter chooses the first match.
- **Lines.** Hover a line to read its connection. Choose it to get the source link in the panel.
- **Access.** Points are buttons: Tab moves between them, Enter chooses one, arrow keys step through them, and Escape goes back to the whole map. In focus, Tab goes through only the centre and its neighbours, in ring order. Faded points are hidden from screen readers. Every change is announced in a status line, and the story captions are a live region. A text version below the diagram lists every point and connection, with sources.
- **Reduced motion.** With `prefers-reduced-motion`, nothing animates and stories do not autoplay.
- **Theming.** It uses only the site's tokens (`--bg`, `--surface`, `--ink`, `--muted`, `--accent`, `--line`, `--focus`, `--edge`, `--n-*`), so it follows all five designs. A container query lays it out by the width of its own box, not the window: 390 px phones have no sideways scroll.

## API
```js
import { mount, prepare, STORIES, CLASSES } from './explorer.js';
const gx = await mount(element, {
  url: '/data/graph.json',   // or data: <graph object>
  stories: STORIES,          // your own steps, same shape (below)
  sources: false,            // show source points at start
  hash: true,                // #focus=<id> and #story=<id>&step=<n> deep links
  reduced: undefined,        // force reduced motion on or off; default follows the browser
  brief: '<url>',            // where "brief" sources link
  onSelect: (id) => {},
});
gx.select('kushan_gaan'); gx.story('links', 2); gx.overview(); gx.lens('kind'); gx.filter('source', true);
gx.state;      // { mode, focus, lens, story, visible }
gx.destroy();
```
The page needs `explorer.css` and, for the colours, the site's `site.css`. The `.gx` rules fall back to the Night colours without it.

## Data contract (`graph.json`)
- `nodes[]`: `{ id, type, label, source }`, optional `note`, `when`, `url`, `native: { text, script, source }`. `type` maps to a class (see `CLASSES`). A trailing `( ... )` in an event's label is shown as its caveat line.
- `edges[]`: `{ from, to, relation, source }`. `source` is a URL or `"brief"`.
- `note` and `date_read` are shown in the empty panel.
- The same off-limits filter as `render.js` drops anything that mentions the Gumrag dance, the Bhari Gan or masks.

A story is `{ id, title, steps: [ step ] }`. A step is `{ title, text, centre?, add?: [ids], edges?: [[from,to]] }`, which grows a ring and keeps the earlier steps' points, or `{ title, text, path: [ids] }`, which draws a chain whose edges are the path's own pairs. Write captions only from facts in the data.

## Wiring it into the site (for the lead)
In `tools/site_build.mjs`, inside the blocks section (just after `cpSync('blocks/lab/harness.js', ...)`):
```js
// The graph explorer web block: its demo page and files at /blocks/graph/.
mkdirSync('site/blocks/graph', { recursive: true });
cpSync('blocks/web/graph-explorer/demo.html', 'site/blocks/graph/index.html');
for (const f of ['explorer.js', 'explorer.css']) cpSync(`blocks/web/graph-explorer/${f}`, `site/blocks/graph/${f}`);
```
This must come after the `rmSync('site/blocks', ...)` near the top, which it does when placed there. You can add a link from the `/blocks/` page, for example `<p><a href="/blocks/graph/">Graph explorer</a>: the data map as stories.</p>`. To bring it into `/map/` itself later, mount it on a `<div>` in place of `[data-map]`. Keep the page's baked text version for readers without JavaScript.

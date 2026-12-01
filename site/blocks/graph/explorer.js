// Graph explorer: an animated, story-led way into the cell's data map (site/data/graph.json).
// A web block proposed by account A (graph-explorer agent, 1 Dec 2026) for the requester's team to take, change or
// leave. One ES module, no dependencies, no network beyond the one JSON file. Usage and the data contract: README.md.
//   import { mount } from './explorer.js';
//   const gx = await mount(document.querySelector('[data-gx]'), { url: '/data/graph.json' });
// Drawn in SVG with the site's colour tokens (explorer.css), so it themes with the five designs. Every fact on screen
// comes from the data file; every connection keeps its source. prefers-reduced-motion: no animation, no autoplay.

const NS = 'http://www.w3.org/2000/svg';
const REPO = 'https://github.com/SovereignWebsite/AgileCell__Video__SSC-Folk-Heritage';
const BRIEF = REPO + '/blob/dev/film/brief.md';

// The same off-limits filter as site/assets/render.js: nothing that mentions these is drawn or listed.
const OFF_LIMITS = /gumrag|bhari\s*gan|\bmask/i;
const allowed = (...t) => !t.some((x) => x && OFF_LIMITS.test(typeof x === 'string' ? x : JSON.stringify(x)));

// Seven visual classes, as on the main data map: colour always paired with shape.
export const CLASSES = [
  { id: 'tradition', name: 'Traditions', shape: 'circle', types: ['tradition'] },
  { id: 'community', name: 'Communities', shape: 'square', types: ['community'] },
  { id: 'language', name: 'Languages and scripts', shape: 'triangle', types: ['language', 'script'] },
  { id: 'place', name: 'Places', shape: 'diamond', types: ['state', 'region', 'district', 'city', 'river', 'venue'] },
  { id: 'practice', name: 'Instruments, roles, festival', shape: 'hexagon', types: ['instrument', 'festival', 'role', 'crop'] },
  { id: 'org', name: 'Organisations, events, media', shape: 'pentagon', types: ['organisation', 'event', 'media', 'work'] },
  { id: 'source', name: 'Sources', shape: 'ring', types: ['source'] },
];
const ORDER = CLASSES.map((c) => c.id);
const classOf = (type) => (CLASSES.find((c) => c.types.includes(type)) || CLASSES[5]).id;
const PRIORITY = { tradition: 400, community: 300, language: 200, place: 60, practice: 40, org: 50, source: 0 };

// ---------- the guided stories ----------
// A step either grows a ring around a centre (`add` keeps the earlier steps' points) or lays out a `path`.
// `edges` are the connections the step is about: drawn in the accent, listed with their sources. Words are written
// only from the data file's own facts; the 2027 events always say "subject to suitable sponsorship".
const EXPLORE_NOTE = 'Exploring, not a programme: the conservatoire says it will only present a tradition with the community that keeps it.';
export const STORIES = [
  {
    id: 'kushan', title: 'Kushan Gaan', steps: [
      { title: 'Kushan Gaan', text: 'A folk drama based on the Krittivasi Ramayan, and one of the two traditions the film tells.', centre: 'kushan_gaan', add: ['kushan_gaan', 'film'], edges: [['film', 'kushan_gaan']] },
      { title: 'Who keeps it', text: 'It is performed by the Koch-Rajbongshi and sung in their language, Kamtapuri or Rangpuri.', add: ['koch_rajbongshi', 'lang_kamtapuri'], edges: [['kushan_gaan', 'koch_rajbongshi'], ['kushan_gaan', 'lang_kamtapuri'], ['koch_rajbongshi', 'lang_kamtapuri']] },
      { title: 'Where', text: 'The conservatoire places it in Goalpara and Dhubri districts of Assam.', add: ['district_goalpara', 'district_dhubri', 'assam'], edges: [['kushan_gaan', 'district_goalpara'], ['kushan_gaan', 'district_dhubri'], ['district_goalpara', 'assam'], ['district_dhubri', 'assam']] },
      { title: 'Who tells it', text: 'A lead singer-narrator, the Mool or geedal; the Doari, a jester and intermediary; and the Pails, a chorus who repeat the refrain.', add: ['role_mool', 'role_doari', 'pails'], edges: [['role_mool', 'kushan_gaan'], ['role_doari', 'kushan_gaan'], ['pails', 'kushan_gaan']] },
      { title: 'What is played', text: 'The bena, a one-stringed bowed instrument the Mool carries, with the aar banshi, mondira, sarinja, akhrai, violin and harmonium.', add: ['bena', 'aar_banshi', 'mondira', 'sarinja', 'akhrai', 'violin', 'harmonium'], edges: [['bena', 'kushan_gaan'], ['role_mool', 'bena'], ['aar_banshi', 'kushan_gaan'], ['mondira', 'kushan_gaan'], ['sarinja', 'kushan_gaan'], ['akhrai', 'kushan_gaan'], ['violin', 'kushan_gaan'], ['harmonium', 'kushan_gaan']] },
      { title: 'What comes next', text: 'The conservatoire is exploring Kushan Gaan for its second workshop, planned for 2027 and subject to suitable sponsorship. ' + EXPLORE_NOTE, add: ['workshop_2027'], edges: [['workshop_2027', 'kushan_gaan']] },
    ],
  },
  {
    id: 'oi-nitom', title: 'Oi Nitom', steps: [
      { title: 'Oi Nitom', text: 'Love songs of the Mising, and the second tradition the film tells.', centre: 'oi_nitom', add: ['oi_nitom', 'film'], edges: [['film', 'oi_nitom']] },
      { title: 'Who sings', text: 'Sung by the Mising, in the Mising language, which is written in the Roman script.', add: ['mising', 'lang_mising', 'script_latin'], edges: [['oi_nitom', 'mising'], ['oi_nitom', 'lang_mising'], ['mising', 'lang_mising'], ['lang_mising', 'script_latin']] },
      { title: 'When', text: 'Oi Nitom is danced at Ali-Aye-Ligang, which the Mising celebrate for five days from the first Wednesday of Gimur Polo, in February. The festival opens the sowing of ahu paddy.', add: ['ali_aye_ligang', 'ahu_paddy'], edges: [['oi_nitom', 'ali_aye_ligang'], ['ali_aye_ligang', 'mising'], ['ali_aye_ligang', 'ahu_paddy']] },
      { title: 'What is played', text: 'At the festival: the dhul, a drum, with the taal, cymbals, the gong and the gungang.', add: ['dhul', 'taal', 'gong', 'gungang'], edges: [['dhul', 'ali_aye_ligang'], ['taal', 'ali_aye_ligang'], ['gong', 'ali_aye_ligang'], ['gungang', 'ali_aye_ligang']] },
      { title: 'Where', text: 'The Mising are concentrated in Dhemaji, Lakhimpur and Majuli districts, and live on the northern banks of the Brahmaputra.', add: ['district_dhemaji', 'district_lakhimpur', 'district_majuli', 'brahmaputra'], edges: [['mising', 'district_dhemaji'], ['mising', 'district_lakhimpur'], ['mising', 'district_majuli'], ['mising', 'brahmaputra']] },
      { title: 'What comes next', text: 'The conservatoire is exploring Ali-Aye-Ligang for its 2027 workshop, subject to suitable sponsorship. ' + EXPLORE_NOTE, add: ['workshop_2027'], edges: [['workshop_2027', 'ali_aye_ligang']] },
    ],
  },
  {
    id: 'links', title: 'What links them', steps: [
      { title: 'Two traditions', text: 'Kushan Gaan, a folk drama of the Koch-Rajbongshi, and Oi Nitom, love songs of the Mising. The film tells both.', path: ['kushan_gaan', 'film', 'oi_nitom'] },
      { title: 'One river', text: 'Kushan Gaan is placed in Dhubri district, whose town stands on the Brahmaputra. The Mising, who sing Oi Nitom, live on its northern banks.', path: ['kushan_gaan', 'district_dhubri', 'brahmaputra', 'mising', 'oi_nitom'] },
      { title: 'One state', text: 'Both lead back to Assam: through Goalpara district for Kushan Gaan, and through Dhemaji district, where the Mising are concentrated, for Oi Nitom.', path: ['kushan_gaan', 'district_goalpara', 'assam', 'district_dhemaji', 'mising', 'oi_nitom'] },
      { title: 'One script', text: 'Kamtapuri, the language of Kushan Gaan, is written in the Bengali–Assamese script. So is Assamese, which the Mising also speak.', path: ['kushan_gaan', 'lang_kamtapuri', 'script_beng_assam', 'lang_assamese', 'mising', 'oi_nitom'] },
      { title: 'One workshop', text: 'The 2027 workshop is exploring Kushan Gaan and Ali-Aye-Ligang, the festival at which Oi Nitom is danced. Subject to suitable sponsorship. ' + EXPLORE_NOTE, path: ['kushan_gaan', 'workshop_2027', 'ali_aye_ligang', 'oi_nitom'] },
    ],
  },
  {
    id: 'workshop-2027', title: 'The 2027 workshop', steps: [
      { title: 'Where it began', text: 'The first Seven Sisters International Music Workshop ran from 26 to 31 October 2026 at Srimanta Sankardev Kalakshetra in Guwahati, organised by the conservatoire.', centre: 'workshop_2026', add: ['workshop_2026', 'kalakshetra', 'guwahati', 'ssc'], edges: [['workshop_2026', 'kalakshetra'], ['kalakshetra', 'guwahati'], ['ssc', 'workshop_2026']] },
      { title: 'The plan', text: 'The conservatoire plans a second workshop, from 31 May to 5 June 2027, subject to suitable sponsorship.', centre: 'workshop_2027', add: ['workshop_2027'], edges: [['ssc', 'workshop_2027']] },
      { title: 'Where', text: 'In Guwahati or the Bodoland Territorial Region: the venue is to be decided by the end of February 2027.', add: ['btr'], edges: [['workshop_2027', 'guwahati'], ['workshop_2027', 'btr']] },
      { title: 'What it explores', text: 'Kushan Gaan and Ali-Aye-Ligang. ' + EXPLORE_NOTE, add: ['kushan_gaan', 'ali_aye_ligang'], edges: [['workshop_2027', 'kushan_gaan'], ['workshop_2027', 'ali_aye_ligang']] },
      { title: 'And beyond', text: 'A London showcase in September 2027 is proposed: an aspiration. A broadcast teaching event is an idea, seeking partners. All of it is subject to suitable sponsorship.', add: ['london_2027', 'london', 'broadcast_idea'], edges: [['ssc', 'london_2027'], ['london_2027', 'london'], ['ssc', 'broadcast_idea']] },
      { title: 'Where the film ends', text: 'The film ends on this workshop: planned, and subject to suitable sponsorship.', add: ['film'], edges: [['film', 'workshop_2027']] },
    ],
  },
];

// ---------- small helpers ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (s) => String(s ?? '').replace(/\s*\u2014\s*/g, ' \u2013 '); // house style: no em dashes
const txt = (s) => esc(plain(s));
const href = (u) => esc(String(u).replace(/[^\x00-\x7F]/g, (c) => encodeURIComponent(c)));
const shortLabel = (l) => String(l).replace(/\s*\(.*\)\s*$/, '');
const cleanRel = (r) => plain(r).replace(/[:\s]+$/, '');
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/[\s,;:]+$/, '') + '…' : s);
const fitW = (s, px, max) => { if (textW(s, px) <= max) return s; let t = s; while (t.length > 4 && textW(t + '\u2026', px) > max) t = t.slice(0, -1); return t.replace(/[\s,;:]+$/, '') + '\u2026'; };
const plural = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;
export function srcName(u) {
  if (!u) return 'source';
  if (u === 'brief') return "the film's brief";
  try {
    const x = new URL(u);
    if (x.hostname === 'as.wikipedia.org') return 'Assamese Wikipedia';
    if (x.hostname.endsWith('wikipedia.org')) return 'Wikipedia: ' + decodeURIComponent(x.pathname.replace('/wiki/', '')).replace(/_/g, ' ');
    if (x.hostname === 'sevensistersconservatoire.org') { const p = x.pathname.replace(/^\/|\/$/g, ''); return 'Conservatoire: ' + (p ? p.split('/').pop().replace(/-/g, ' ') : 'home page'); }
    if (x.hostname.endsWith('blogspot.com')) return 'A. Barua (2015)';
    return x.hostname.replace(/^www\./, '');
  } catch { return 'source'; }
}
const srcLink = (u, brief) => (u === 'brief'
  ? `<a class="gx-src" href="${esc(brief)}">the film's brief (not a public source)</a>`
  : `<a class="gx-src" href="${href(u)}">${esc(srcName(u))}</a>`);
function srcGroup(u) {
  if (u === 'brief') return "The film's own brief";
  try { const h = new URL(u).hostname; if (h.endsWith('wikipedia.org')) return 'Wikipedia'; if (h === 'sevensistersconservatoire.org') return "The conservatoire's pages"; } catch { /* fall through */ }
  return srcName(u);
}
// The plain-language caveat an event carries (its date, and whether it is planned or proposed).
function caveatOf(n) {
  if (n.type === 'event') { const m = /\(([^)]*)\)\s*$/.exec(n.label); if (m) return plain(m[1]).replace(/subject to (suitable )?sponsorship/, 'subject to suitable sponsorship'); }
  return '';
}
function shapeEl(shape, r) {
  const poly = (k, rot = -Math.PI / 2) => Array.from({ length: k }, (_, i) => { const a = rot + (i * 2 * Math.PI) / k; return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`; }).join(' ');
  let el;
  if (shape === 'circle' || shape === 'ring') { el = document.createElementNS(NS, 'circle'); el.setAttribute('r', shape === 'ring' ? r * 0.75 : r); }
  else if (shape === 'square') { el = document.createElementNS(NS, 'rect'); const s = r * 0.85; el.setAttribute('x', -s); el.setAttribute('y', -s); el.setAttribute('width', 2 * s); el.setAttribute('height', 2 * s); }
  else { el = document.createElementNS(NS, 'polygon'); el.setAttribute('points', shape === 'triangle' ? poly(3) : shape === 'diamond' ? poly(4) : shape === 'hexagon' ? poly(6, 0) : poly(5)); if (shape === 'triangle') el.setAttribute('transform', `translate(0 ${r * 0.15})`); }
  return el;
}
const swatch = (cls) => { const c = CLASSES.find((x) => x.id === cls); const s = shapeEl(c.shape, 7); s.setAttribute('class', `gx-shape gx-c-${cls}`); return `<svg class="gx-sw" viewBox="-10 -10 20 20" width="20" height="20" aria-hidden="true" focusable="false">${s.outerHTML}</svg>`; };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function wrap(s, max) { const out = []; let line = ''; for (const w of s.split(' ')) { if ((line + ' ' + w).trim().length > max && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); } if (line) out.push(line); return out.slice(0, 3); }

// ---------- data ----------
export function prepare(G) {
  const nodes = (G?.nodes || []).filter((n) => n && n.id && allowed(n.label, n.note, n.native));
  const ids = new Set(nodes.map((n) => n.id));
  const edges = (G?.edges || []).filter((e) => ids.has(e.from) && ids.has(e.to) && allowed(e.relation));
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const links = Object.fromEntries(nodes.map((n) => [n.id, []]));
  for (const e of edges) { links[e.from].push({ dir: 'out', other: e.to, e }); links[e.to].push({ dir: 'in', other: e.from, e }); }
  return { nodes, edges, byId, links, note: G?.note || '', date_read: G?.date_read || '' };
}

let mounts = 0;
const measureCtx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
const widths = new Map();
function textW(s, px, weight = 400) {
  const k = px + '|' + weight + '|' + s; let w = widths.get(k);
  if (w == null) { if (measureCtx) { measureCtx.font = `${weight} ${px}px Inter, "Noto Sans Bengali", system-ui, sans-serif`; w = measureCtx.measureText(s).width; } else w = s.length * px * 0.55; widths.set(k, w); }
  return w;
}

// ---------- mount ----------
export async function mount(root, opts = {}) {
  const o = { url: '/data/graph.json', stories: STORIES, sources: false, hash: true, brief: BRIEF, ...opts };
  const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  let reduced = o.reduced ?? mq.matches;
  const G = o.data || await fetch(o.url, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(`graph data: ${r.status}`); return r.json(); });
  const g = prepare(G);
  const uid = 'gx' + (++mounts);
  const visibleClass = Object.fromEntries(ORDER.map((c) => [c, c !== 'source' || !!o.sources]));
  const counts = Object.fromEntries(ORDER.map((c) => [c, g.nodes.filter((n) => classOf(n.type) === c).length]));
  const stories = (o.stories || []).map((s) => ({ ...s, steps: s.steps.filter((st) => (st.path || st.add || []).every((id) => g.byId[id])) })).filter((s) => s.steps.length);

  root.classList.add('gx');
  root.innerHTML = `
<div class="gx-stories" role="group" aria-labelledby="${uid}-sk">
  <p class="gx-k" id="${uid}-sk">Stories</p>
  ${stories.map((s) => `<button type="button" class="gx-story" data-gx-story="${esc(s.id)}" aria-pressed="false">${esc(s.title)}</button>`).join('')}
</div>
<div class="gx-tools">
  <div class="gx-search">
    <label for="${uid}-q">Find a point</label>
    <input id="${uid}-q" type="search" autocomplete="off" spellcheck="false" placeholder="a tradition, place, instrument" aria-describedby="${uid}-qn" aria-controls="${uid}-qr">
    <p class="gx-qn" id="${uid}-qn" aria-live="polite"></p>
    <ul class="gx-results" id="${uid}-qr"></ul>
  </div>
  <details class="gx-more" open><summary>Arrange and filter</summary><div class="gx-more-in">
  <fieldset class="gx-lens"><legend>Arrange by</legend>
    <label><input type="radio" name="${uid}-lens" value="links" checked> Connections</label>
    <label><input type="radio" name="${uid}-lens" value="kind"> Kind</label>
    <label><input type="radio" name="${uid}-lens" value="source"> Source</label>
  </fieldset>
  <fieldset class="gx-filters"><legend>Show</legend>
    ${ORDER.filter((c) => counts[c]).map((c) => `<label class="gx-chip"><input type="checkbox" value="${c}"${visibleClass[c] ? ' checked' : ''}>${swatch(c)}<span>${esc(CLASSES.find((x) => x.id === c).name)}</span> <span class="gx-count">${counts[c]}</span></label>`).join('')}
  </fieldset>
  </div></details>
</div>
<div class="gx-main">
  <div class="gx-stage">
    <svg class="gx-svg" role="group" aria-label="Diagram of the data map. Tab moves between its points, Enter chooses one, Escape returns to the whole map.">
      <defs>
        <marker id="${uid}-arr" class="gx-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1L10,5L0,9z"/></marker>
        <marker id="${uid}-arr2" class="gx-arrow gx-arrow--on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1L10,5L0,9z"/></marker>
      </defs>
      <rect class="gx-bg" x="0" y="0" width="100%" height="100%"/>
      <g class="gx-groups" aria-hidden="true"></g>
      <g class="gx-edges" aria-hidden="true"></g>
      <g class="gx-hits" aria-hidden="true"></g>
      <g class="gx-rels" aria-hidden="true"></g>
      <g class="gx-nodes"></g>
    </svg>
    <button type="button" class="gx-whole" hidden>Whole map</button>
    <div class="gx-tip" aria-hidden="true" hidden></div>
  </div>
  <section class="gx-caption" aria-labelledby="${uid}-ch" hidden>
    <p class="gx-k"><span data-gxr="story-name"></span> <span class="gx-step" data-gxr="step-n"></span></p>
    <h3 id="${uid}-ch" data-gxr="step-title" tabindex="-1"></h3>
    <div aria-live="polite" data-gxr="step-body"></div>
    <div class="gx-bar" aria-hidden="true"><span data-gxr="bar"></span></div>
    <div class="gx-ctrl">
      <button type="button" data-gx-act="prev">Previous</button>
      <button type="button" data-gx-act="play" aria-pressed="false">Pause</button>
      <button type="button" data-gx-act="next">Next</button>
      <button type="button" data-gx-act="end">End the story</button>
    </div>
  </section>
  <section class="gx-panel" aria-label="Chosen point">
    <div data-gxr="panel" aria-live="polite"></div>
  </section>
</div>
<details class="gx-text"><summary>Text version: every point and connection, with sources</summary><div data-gxr="text"></div></details>
<p class="gx-sr" role="status" data-gxr="status"></p>`;

  const $ = (s) => root.querySelector(s);
  const stage = $('.gx-stage'), svg = $('.gx-svg'), tip = $('.gx-tip'), whole = $('.gx-whole');
  const L = { groups: $('.gx-groups'), edges: $('.gx-edges'), hits: $('.gx-hits'), rels: $('.gx-rels'), nodes: $('.gx-nodes') };
  const panel = $('[data-gxr="panel"]'), status = $('[data-gxr="status"]'), caption = $('.gx-caption');
  const qIn = $(`#${uid}-q`), qList = $(`#${uid}-qr`), qN = $(`#${uid}-qn`);

  // ----- build the points and lines once -----
  const deg = {}; for (const e of g.edges) { deg[e.from] = (deg[e.from] || 0) + 1; deg[e.to] = (deg[e.to] || 0) + 1; }
  const rand = rng(97);
  const N = g.nodes.map((d, i) => {
    const cls = classOf(d.type);
    const n = { d, id: d.id, cls, deg: deg[d.id] || 0, name: shortLabel(d.label), cav: caveatOf(d), r0: cls === 'source' ? 6 : (cls === 'tradition' || cls === 'community' || cls === 'language') ? 11 : 8 };
    n.r = n.r0; n.x = n.tx = 0; n.y = n.ty = 0; n.op = 0; n.top = 0;
    const a = i * 2.39996, rr = 6 * Math.sqrt(i + 1); n.sx = Math.cos(a) * rr + rand(); n.sy = Math.sin(a) * rr + rand(); n.vx = 0; n.vy = 0;
    const el = document.createElementNS(NS, 'g'); el.setAttribute('class', `gx-node gx-c-${cls}`); el.dataset.id = d.id;
    el.setAttribute('role', 'button'); el.setAttribute('aria-pressed', 'false');
    const hit = document.createElementNS(NS, 'circle'); hit.setAttribute('class', 'gx-hit'); hit.setAttribute('r', 20);
    const shapeG = document.createElementNS(NS, 'g'); shapeG.setAttribute('class', 'gx-mark');
    const sh = shapeEl(CLASSES.find((c) => c.id === cls).shape, n.r0); sh.setAttribute('class', `gx-shape gx-c-${cls}`); shapeG.appendChild(sh);
    const t = document.createElementNS(NS, 'text'); t.setAttribute('class', 'gx-label');
    el.append(hit, shapeG, t); n.el = el; n.mark = shapeG; n.text = t; n.labKey = '';
    return n;
  });
  const byId = Object.fromEntries(N.map((n) => [n.id, n]));
  const E = g.edges.map((e, i) => {
    const line = document.createElementNS(NS, 'line'); line.setAttribute('class', 'gx-edge'); line.setAttribute('pathLength', '1');
    const hit = document.createElementNS(NS, 'line'); hit.setAttribute('class', 'gx-ehit'); hit.dataset.i = i;
    L.edges.appendChild(line); L.hits.appendChild(hit);
    return { e, i, a: byId[e.from], b: byId[e.to], line, hit, op: 0, top: 0, kind: '', rel: null };
  });
  const edgeKey = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const edgesBetween = {}; for (const x of E) (edgesBetween[edgeKey(x.a.id, x.b.id)] ||= []).push(x);
  const nodeOrder = [...N].sort((a, b) => ORDER.indexOf(a.cls) - ORDER.indexOf(b.cls) || b.deg - a.deg || a.name.localeCompare(b.name));
  for (const n of nodeOrder) L.nodes.appendChild(n.el);

  // ----- state -----
  let W = 0, H = 0, narrow = false, lens = 'links', mode = 'overview', focus = null, story = null, hover = null, kbd = null;
  let groupBoxes = [], factsOpen = null, alpha = 1, raf = 0, fit = null, timer = 0, playing = !reduced, history = [];
  const visible = (n) => visibleClass[n.cls];
  const say = (s) => { status.textContent = ''; setTimeout(() => { status.textContent = s; }, 30); };

  // ----- the force layout (overview, "Connections") -----
  function tick() {
    const vis = N.filter(visible), k = vis.length;
    const C = 900 / Math.max(k, 1) * 3;
    for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) {
      const p = vis[i], q = vis[j]; const dx = p.sx - q.sx, dy = p.sy - q.sy; const d2 = Math.max(dx * dx + dy * dy, 4);
      const f = (C * alpha) / d2; p.vx += dx * f; p.vy += dy * f; q.vx -= dx * f; q.vy -= dy * f;
    }
    for (const x of E) {
      if (!visible(x.a) || !visible(x.b)) continue;
      const dx = x.b.sx + x.b.vx - x.a.sx - x.a.vx, dy = x.b.sy + x.b.vy - x.a.sy - x.a.vy; const l = Math.sqrt(dx * dx + dy * dy) || 1;
      const s = ((l - 26) / l) * alpha * (1 / Math.min(x.a.deg, x.b.deg)) * 0.9; const bias = x.a.deg / (x.a.deg + x.b.deg);
      x.b.vx -= dx * s * bias; x.b.vy -= dy * s * bias; x.a.vx += dx * s * (1 - bias); x.a.vy += dy * s * (1 - bias);
    }
    const asp = W && H ? W / H : 1.5;
    for (const n of vis) { n.vx -= n.sx * 0.03 * alpha / Math.sqrt(asp); n.vy -= n.sy * 0.03 * alpha * Math.sqrt(asp); n.vx *= 0.6; n.vy *= 0.6; n.sx += n.vx; n.sy += n.vy; }
    alpha *= 0.982;
  }
  function overviewTargets() {
    const vis = N.filter(visible); if (!vis.length) return;
    if (lens === 'links') {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const n of vis) { x0 = Math.min(x0, n.sx); x1 = Math.max(x1, n.sx); y0 = Math.min(y0, n.sy); y1 = Math.max(y1, n.sy); }
      const want = { x0, x1, y0, y1 };
      if (!fit || reduced) fit = want; else for (const k in fit) fit[k] += (want[k] - fit[k]) * 0.2;
      const padL = narrow ? 18 : 30, padR = narrow ? 18 : 120, padY = 30;
      const sx = (W - padL - padR) / Math.max(fit.x1 - fit.x0, 1), sy = (H - 2 * padY) / Math.max(fit.y1 - fit.y0, 1);
      for (const n of vis) { n.tx = padL + (n.sx - fit.x0) * sx; n.ty = padY + (n.sy - fit.y0) * sy; }
      L.groups.textContent = ''; groupBoxes = [];
    } else {
      const key = lens === 'kind' ? (n) => n.cls : (n) => srcGroup(n.d.source);
      const groups = []; const gi = {};
      for (const n of [...vis].sort((a, b) => b.deg - a.deg)) { const k = key(n); if (!(k in gi)) { gi[k] = groups.length; groups.push({ k, list: [] }); } groups[gi[k]].list.push(n); }
      if (lens === 'kind') groups.sort((a, b) => ORDER.indexOf(a.k) - ORDER.indexOf(b.k)); else groups.sort((a, b) => b.list.length - a.list.length);
      // Cells: one weighted row for a few groups on a wide stage, else a grid.
      let cells;
      if (!narrow && groups.length <= 4) {
        const wt = groups.map((x) => Math.max(Math.sqrt(x.list.length) + 1, 4.6)); const sum = wt.reduce((a, b) => a + b, 0); let x0 = 0;
        cells = groups.map((x, i) => { const w = (W * wt[i]) / sum; const c = { cx: x0 + w / 2, cy: H / 2 + 14, w, h: H - 60 }; x0 += w; return c; });
      } else {
        const cols = narrow ? 2 : 3, rows = Math.ceil(groups.length / cols), cw = W / cols, ch = (H - 20) / rows;
        cells = groups.map((x, i) => ({ cx: cw * (i % cols + 0.5), cy: 30 + ch * (Math.floor(i / cols) + 0.5), w: cw, h: ch - 30 }));
      }
      const step = Math.min(narrow ? 12 : 19, ...groups.map((x, i) => (Math.min(cells[i].w, cells[i].h) * 0.4) / (1.15 * Math.sqrt(x.list.length + 0.5))));
      let html = ''; groupBoxes = [];
      groups.forEach((gr, i) => {
        const { cx, cy } = cells[i];
        gr.list.forEach((n, j) => { const a = j * 2.39996, rr = step * Math.sqrt(j + 0.5) * 1.15; n.tx = cx + Math.cos(a) * rr; n.ty = cy + Math.sin(a) * rr; });
        const R = step * Math.sqrt(gr.list.length) * 1.15 + 14;
        const name = lens === 'kind' ? CLASSES.find((c) => c.id === gr.k).name : gr.k;
        const gy = Math.max(16, cy - R - 6), gw = textW(name, 13, 600) + 30; groupBoxes.push({ x0: cx - gw / 2, x1: cx + gw / 2, y0: gy - 14, y1: gy + 4 });
        html += `<text class="gx-group" x="${cx.toFixed(1)}" y="${gy.toFixed(1)}" text-anchor="middle">${esc(fitW(name, 13, cells[i].w - 36))} <tspan class="gx-gn">${gr.list.length}</tspan></text>`;
      });
      L.groups.innerHTML = html;
    }
  }

  // ----- layouts around a centre, and along a path -----
  function around(centre, others, { rel }) {
    const c = byId[centre]; const k = others.length;
    const lines = (n) => [rel(n) && { t: clip(rel(n), narrow ? 26 : 34), c: 'gx-rel' }, { t: clip(n.name, narrow ? 24 : 34), c: 'gx-name' }, n.cav && { t: clip(n.cav, narrow ? 30 : 40), c: 'gx-cav' }].filter(Boolean);
    c.r = 15;
    if (narrow) {
      c.tx = 30; c.ty = H / 2;
      c.lab = { side: 'belowStart', lines: [{ t: clip(c.name, 22), c: 'gx-name gx-strong' }, c.cav && { t: clip(c.cav, 34), c: 'gx-cav' }].filter(Boolean) };
      const rx = Math.max(110, Math.min(W - 30 - 160, 190)), ry = H / 2 - 50; c.ty = H / 2 + 14;
      others.forEach((n, i) => { const t = k === 1 ? 0 : -0.94 + (1.88 * i) / (k - 1); const y = t * ry; n.tx = c.tx + rx * Math.sqrt(Math.max(0, 1 - t * t)) * 0.92 + 28; n.ty = c.ty + y; const room = W - n.tx - n.r0 - 14; n.lab = { side: 'right', lines: lines(n).map((l) => ({ ...l, t: fitW(l.t, l.c === 'gx-name' ? 13 : 12, room) })) }; });
      if (k && others.some((n) => Math.abs(n.ty - c.ty) < 26)) c.lab.side = 'aboveStart';
    } else {
      c.tx = W / 2; c.ty = H / 2;
      c.lab = { side: 'below', lines: [{ t: c.name, c: 'gx-name gx-strong' }, c.cav && { t: c.cav, c: 'gx-cav' }].filter(Boolean) };
      const rx = Math.min(W / 2 - 190, 110 + k * 26), ry = Math.min(H / 2 - 64, 80 + k * 16);
      const start = k <= 2 ? 0 : -Math.PI / 2;
      const sideOf = (i) => { const a = start + (i * 2 * Math.PI) / Math.max(k, 1); return Math.abs(Math.cos(a)) < 0.3 ? (Math.sin(a) < 0 ? 'above' : 'below') : 'side'; };
      const sideCount = { above: 0, below: 0, side: 0 }; others.forEach((n, i) => sideCount[sideOf(i)]++);
      others.forEach((n, i) => {
        const a = start + (i * 2 * Math.PI) / Math.max(k, 1); const ca = Math.cos(a), sa = Math.sin(a);
        n.tx = c.tx + rx * ca; n.ty = c.ty + ry * sa;
        const side = Math.abs(ca) < 0.3 ? (sa < 0 ? 'above' : 'below') : ca > 0 ? 'right' : 'left';
        const room = side === 'right' ? W - n.tx - n.r0 - 12 : side === 'left' ? n.tx - n.r0 - 12 : Math.min(260, Math.max(90, ((2 * Math.PI * rx) / Math.max(k, 1)) * (sideCount[side] === 1 ? 1.9 : 0.92)));
        n.lab = { side, lines: lines(n).map((l) => ({ ...l, t: fitW(l.t, l.c === 'gx-name' ? 14 : 12, room) })) };
      });
    }
  }
  function along(path) {
    const k = path.length; const P = path.map((id) => byId[id]);
    P.forEach((n, i) => {
      n.r = i === 0 || i === k - 1 ? 13 : 10;
      const lines = [{ t: clip(n.name, narrow ? 26 : 30), c: 'gx-name' + (i === 0 || i === k - 1 ? ' gx-strong' : '') }, n.cav && { t: clip(n.cav, 34), c: 'gx-cav' }].filter(Boolean);
      if (narrow) { n.tx = 34; n.ty = 84 + (i * (H - 124)) / Math.max(k - 1, 1); n.lab = { side: 'right', lines: lines.map((l) => ({ ...l, t: fitW(l.t, l.c.includes('gx-name') ? 13 : 12, W - 34 - n.r - 14) })) }; }
      else { const up = i % 2 === 0; n.tx = 90 + (i * (W - 180)) / Math.max(k - 1, 1); n.ty = H / 2 + (up ? -1 : 1) * Math.min(110, H * 0.2); n.lab = { side: up ? 'above' : 'below', lines }; }
    });
  }

  // ----- apply a state: compute every target, opacity, label and edge style -----
  function apply() {
    narrow = W < 640;
    root.classList.toggle('gx-narrow', narrow);
    for (const n of N) { n.r = n.r0; n.lab = null; n.role = ''; }
    for (const x of E) { x.top = 0; x.kind = ''; x.relText = null; }
    let on = new Set(), trail = new Set(), focusNeighbours = [];
    const H0 = narrow ? 500 : Math.round(Math.max(520, Math.min(700, W * 0.62)));
    if (mode === 'focus') {
      const seen = new Map();
      for (const l of g.links[focus]) { const n = byId[l.other]; if (!visible(n) || n.id === focus) continue; if (!seen.has(n.id)) seen.set(n.id, { n, ls: [] }); seen.get(n.id).ls.push(l); }
      focusNeighbours = [...seen.values()].sort((a, b) => ORDER.indexOf(a.n.cls) - ORDER.indexOf(b.n.cls) || a.n.name.localeCompare(b.n.name));
      const k = focusNeighbours.length;
      H = narrow ? Math.max(H0, k * 44 + 90) : Math.max(H0, k > 24 ? 760 : H0);
      setSize();
      const relOf = Object.fromEntries(focusNeighbours.map(({ n, ls }) => [n.id, ls.map((l) => cleanRel(l.e.relation)).join('; ')]));
      around(focus, focusNeighbours.map((x) => x.n), { rel: (n) => relOf[n.id] });
      on = new Set([focus, ...focusNeighbours.map((x) => x.n.id)]);
      for (const x of E) if ((x.a.id === focus && on.has(x.b.id)) || (x.b.id === focus && on.has(x.a.id))) { x.top = 1; x.kind = 'focus'; }
    } else if (mode === 'story') {
      const st = story.s.steps[story.i];
      const ids = st.path ? st.path : storyNodes(story.s, story.i);
      const k = ids.length;
      H = st.path ? (narrow ? Math.max(H0, k * 96 + 40) : H0) : (narrow ? Math.max(H0, k * 44 + 90) : H0);
      setSize();
      const pairs = st.path ? st.path.slice(1).map((b, i) => [st.path[i], b]) : (st.edges || []);
      for (const [a, b] of pairs) for (const x of edgesBetween[edgeKey(a, b)] || []) trail.add(x);
      if (st.path) along(st.path);
      else {
        const centre = storyCentre(story.s, story.i);
        const rel = (n) => { const xs = edgesBetween[edgeKey(n.id, centre)]; if (xs) return xs.map((x) => cleanRel(x.e.relation)).join('; '); const y = E.find((x) => trail.has(x) && (x.a === n || x.b === n)); return y ? cleanRel(y.e.relation) : ''; };
        around(centre, ids.filter((id) => id !== centre).map((id) => byId[id]).sort((a, b) => ORDER.indexOf(a.cls) - ORDER.indexOf(b.cls) || a.name.localeCompare(b.name)), { rel });
      }
      on = new Set(ids);
      for (const x of E) if (on.has(x.a.id) && on.has(x.b.id) && x.a.cls !== 'source' && x.b.cls !== 'source') { x.top = trail.has(x) ? 1 : 0.5; x.kind = trail.has(x) ? 'trail' : 'story'; }
      if (st.path) for (const x of trail) x.relText = cleanRel(x.e.relation);
    } else {
      H = H0; setSize();
      overviewTargets();
      for (const x of E) if (visible(x.a) && visible(x.b)) { x.top = lens === 'links' ? 0.75 : 0.18; x.kind = 'base'; }
    }
    for (const n of N) {
      const vis = visible(n) || on.has(n.id);
      n.role = mode === 'overview' ? (vis ? 'on' : 'off') : on.has(n.id) ? 'on' : vis ? 'faded' : 'off';
      n.top = n.role === 'on' ? 1 : n.role === 'faded' ? 0.07 : 0;
      const active = n.role === 'on';
      n.el.setAttribute('tabindex', active ? '0' : '-1');
      if (active) n.el.removeAttribute('aria-hidden'); else n.el.setAttribute('aria-hidden', 'true');
      n.el.classList.toggle('is-centre', (mode === 'focus' && n.id === focus) || (mode === 'story' && !!n.lab && n.r === 15));
      n.el.setAttribute('aria-pressed', String(mode === 'focus' && n.id === focus));
      n.el.setAttribute('aria-label', ariaFor(n, focusNeighbours));
      n.mark.setAttribute('transform', `scale(${(n.r / n.r0).toFixed(3)})`);
      if (n.role !== 'off') n.el.style.display = '';
      if (n.role === 'off' && !n.op) n.el.style.display = 'none';
      if (n.role !== 'on') { n.lab = n.lab && null; }
    }
    // Keyboard order follows the picture: the centre first, then round the ring.
    if (mode !== 'overview') {
      const first = mode === 'focus' ? [byId[focus], ...focusNeighbours.map((x) => x.n)] : N.filter((n) => on.has(n.id)).sort((a, b) => Math.atan2(a.ty - H / 2, a.tx - W / 2) - Math.atan2(b.ty - H / 2, b.tx - W / 2));
      const had = document.activeElement; for (const n of first) L.nodes.appendChild(n.el); if (had && root.contains(had) && had !== document.activeElement) had.focus({ preventScroll: true });
    } else { const had = document.activeElement; for (const n of nodeOrder) L.nodes.appendChild(n.el); if (had && root.contains(had) && had !== document.activeElement) had.focus({ preventScroll: true }); }
    for (const x of E) {
      x.line.setAttribute('class', `gx-edge gx-e-${x.kind || 'none'}`);
      x.line.removeAttribute('marker-end');
      if (x.kind === 'focus' || x.kind === 'trail') x.line.setAttribute('marker-end', `url(#${uid}-${x.kind === 'trail' ? 'arr2' : 'arr'})`);
      x.hit.style.display = x.top ? '' : 'none';
    }
    // Draw the trail on, once the points have moved.
    if (trail.size && !reduced) { for (const x of trail) { x.line.classList.add('gx-draw'); } requestAnimationFrame(() => requestAnimationFrame(() => { for (const x of trail) x.line.classList.add('is-drawn'); })); }
    relLabels([...trail].filter((x) => x.relText));
    whole.hidden = mode === 'overview';
    svg.classList.toggle('is-focus', mode !== 'overview');
    kick();
  }
  function storyNodes(s, i) { const ids = []; for (let j = 0; j <= i; j++) { const st = s.steps[j]; if (st.path) { if (j === i) return st.path; continue; } for (const id of [...(st.add || []), ...(st.edges || []).flat()]) if (!ids.includes(id) && byId[id]) ids.push(id); } return ids; }
  function storyCentre(s, i) { for (let j = i; j >= 0; j--) if (s.steps[j].centre) return s.steps[j].centre; return storyNodes(s, i)[0]; }
  function relLabels(list) {
    L.rels.textContent = '';
    for (const x of list) {
      const t = document.createElementNS(NS, 'text'); t.setAttribute('class', 'gx-reltext'); t.setAttribute('text-anchor', narrow ? 'start' : 'middle');
      wrap(x.relText, narrow ? 30 : 22).forEach((ln, i) => { const s = document.createElementNS(NS, 'tspan'); s.setAttribute('x', 0); s.setAttribute('dy', i ? 14 : 0); s.textContent = ln; t.appendChild(s); });
      x.relEl = t; L.rels.appendChild(t);
    }
  }
  function ariaFor(n, nb) {
    const kind = n.d.type;
    if (mode === 'focus' && n.id !== focus) { const f = byId[focus]; const ls = (nb.find((x) => x.n === n) || { ls: [] }).ls; return `${n.name}, ${kind}: ${ls.map((l) => (l.dir === 'out' ? `${f.name} ${cleanRel(l.e.relation)} ${n.name}` : `${n.name} ${cleanRel(l.e.relation)} ${f.name}`)).join('; ')}`; }
    if (mode === 'focus') return `${n.name}, ${kind}, chosen: ${plural(nb.length, 'connected point')} shown around it`;
    return `${n.name}${n.cav ? ` (${n.cav})` : ''}, ${kind}, ${plural(g.links[n.id].filter((l) => visible(byId[l.other])).length, 'connection')}`;
  }
  function setSize() { svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H); }

  // ----- labels -----
  const LH = 15;
  function setLabel(n, lab) {
    const key = lab ? `${lab.side}|${n.r}|${lab.lines.map((l) => l.c + ':' + l.t).join('|')}` : 'hide';
    if (n.labKey === key) return; n.labKey = key; const t = n.text;
    if (!lab) { t.setAttribute('visibility', 'hidden'); return; }
    t.removeAttribute('visibility'); t.textContent = '';
    const k = lab.lines.length, r = n.r; let x = 0, anchor = 'start', y0;
    switch (lab.side) {
      case 'left': x = -(r + 7); anchor = 'end'; y0 = -((k - 1) * LH) / 2 + 4.5; break;
      case 'below': anchor = 'middle'; y0 = r + 16; break;
      case 'above': anchor = 'middle'; y0 = -(r + 8) - (k - 1) * LH; break;
      case 'belowStart': x = -r; y0 = r + 18; break;
      case 'aboveStart': x = -r; y0 = -(r + 10) - (k - 1) * LH; break;
      default: x = r + 7; y0 = -((k - 1) * LH) / 2 + 4.5;
    }
    t.setAttribute('text-anchor', anchor);
    lab.lines.forEach((l, i) => { const s = document.createElementNS(NS, 'tspan'); s.setAttribute('x', x); s.setAttribute('y', (y0 + i * LH).toFixed(1)); s.setAttribute('class', l.c); s.textContent = l.t; t.appendChild(s); });
  }
  // Overview: the most important names first; a name is shown only where it has room.
  function placeLabels() {
    const fs = narrow ? 13 : 14; const boxes = [...groupBoxes];
    const cand = N.filter((n) => n.role === 'on' && n.op > 0.4).map((n) => ({ n, p: (n === hover || n === kbd ? 10000 : 0) + PRIORITY[n.cls] + n.deg * 6 })).sort((a, b) => b.p - a.p);
    const marks = cand.map(({ n }) => ({ x0: n.x - n.r, x1: n.x + n.r, y0: n.y - n.r, y1: n.y + n.r, n }));
    const hits = (b) => boxes.some((c) => b.x0 < c.x1 && b.x1 > c.x0 && b.y0 < c.y1 && b.y1 > c.y0) || marks.some((m) => m.n !== b.n && b.x0 < m.x1 && b.x1 > m.x0 && b.y0 < m.y1 && b.y1 > m.y0);
    for (const { n, p } of cand) {
      const name = clip(n.name, 30); const lines = [{ t: name, c: 'gx-name' + (n.cls === 'tradition' || n.cls === 'community' ? ' gx-strong' : '') }];
      if (n.cav && !narrow) lines.push({ t: clip(n.cav, 40), c: 'gx-cav' });
      const w = Math.max(...lines.map((l) => textW(l.t, l.c === 'gx-cav' ? 12 : fs, l.c.includes('strong') ? 600 : 400))) + 4, h = lines.length * LH + 2;
      const R = { x0: n.x + n.r + 5, x1: n.x + n.r + 5 + w, y0: n.y - h / 2, y1: n.y + h / 2, n };
      const Lf = { x0: n.x - n.r - 5 - w, x1: n.x - n.r - 5, y0: R.y0, y1: R.y1, n };
      let side = null;
      if (R.x1 < W - 2 && !hits(R)) { side = 'right'; boxes.push(R); } else if (Lf.x0 > 2 && !hits(Lf)) { side = 'left'; boxes.push(Lf); } else if (p >= 10000) side = R.x1 < W - 2 ? 'right' : 'left';
      setLabel(n, side ? { side, lines } : null);
    }
    for (const n of N) if (!(n.role === 'on' && n.op > 0.4)) setLabel(n, null);
  }

  // ----- the animation loop -----
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame() {
    raf = 0; let moving = false;
    if (mode === 'overview' && lens === 'links' && alpha > 0.003) {
      if (reduced) { while (alpha > 0.003) tick(); } else { tick(); tick(); moving = true; }
      overviewTargets();
    }
    const k = reduced ? 1 : 0.13, ko = reduced ? 1 : 0.16;
    for (const n of N) {
      if (!n.x && !n.y) { n.x = W / 2; n.y = H / 2; }
      const dx = n.tx - n.x, dy = n.ty - n.y; n.x += dx * k; n.y += dy * k; n.op += (n.top - n.op) * ko;
      if (Math.abs(n.top - n.op) < 0.01) n.op = n.top;
      if (Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3 || n.op !== n.top) moving = true;
      if (n.role === 'off' && n.op === 0) n.el.style.display = 'none';
      n.el.setAttribute('transform', `translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})`);
      n.el.style.opacity = n.op.toFixed(3);
    }
    for (const x of E) {
      x.op += (x.top - x.op) * ko; if (Math.abs(x.top - x.op) < 0.01) x.op = x.top;
      const vis = Math.min(x.a.op, x.b.op) * x.op;
      if (vis < 0.01) { x.line.style.display = 'none'; continue; }
      x.line.style.display = '';
      const dx = x.b.x - x.a.x, dy = x.b.y - x.a.y, l = Math.sqrt(dx * dx + dy * dy) || 1;
      const ra = (x.a.r + 2) / l, rb = (x.b.r + (x.kind === 'focus' || x.kind === 'trail' ? 4 : 2)) / l;
      const c = [x.a.x + dx * ra, x.a.y + dy * ra, x.b.x - dx * rb, x.b.y - dy * rb];
      x.line.setAttribute('x1', c[0].toFixed(1)); x.line.setAttribute('y1', c[1].toFixed(1)); x.line.setAttribute('x2', c[2].toFixed(1)); x.line.setAttribute('y2', c[3].toFixed(1));
      x.hit.setAttribute('x1', c[0].toFixed(1)); x.hit.setAttribute('y1', c[1].toFixed(1)); x.hit.setAttribute('x2', c[2].toFixed(1)); x.hit.setAttribute('y2', c[3].toFixed(1));
      x.line.style.opacity = vis.toFixed(3);
      if (x.relEl) { const mx = (x.a.x + x.b.x) / 2, my = (x.a.y + x.b.y) / 2; x.relEl.setAttribute('transform', narrow ? `translate(${(mx + 14).toFixed(1)} ${(my + 4).toFixed(1)})` : `translate(${mx.toFixed(1)} ${(my - 8 - (x.relEl.childNodes.length - 1) * 14).toFixed(1)})`); x.relEl.style.opacity = vis.toFixed(3); }
    }
    if (mode === 'overview') placeLabels(); else for (const n of N) setLabel(n, n.role === 'on' ? n.lab : null);
    if (moving) raf = requestAnimationFrame(frame);
  }

  // ----- the panel -----
  function connItem(l, from) {
    const other = byId[l.other];
    const name = `<button type="button" class="gx-link" data-gx-node="${esc(other.id)}">${esc(other.name)}</button>`;
    const phrase = l.dir === 'out' ? `<span class="gx-relw">${txt(cleanRel(l.e.relation))}</span> ${name}` : `${name} <span class="gx-relw">${txt(cleanRel(l.e.relation))}</span> ${esc(from)}`;
    const cav = l.e.relation === 'exploring tradition' ? ` <span class="gx-caveat">${esc(EXPLORE_NOTE)}</span>` : '';
    return `<li>${phrase}${cav} <span class="gx-via">(${srcLink(l.e.source, o.brief)})</span></li>`;
  }
  function detail(id) {
    const n = byId[id], d = n.d;
    const ls = g.links[id].filter((l) => !(byId[l.other].cls === 'source' && l.e.relation === 'described in'));
    const described = g.links[id].filter((l) => l.e.relation === 'described in');
    const sources = [...new Set([d.source, d.url, d.coord_source].filter(Boolean))];
    const nat = d.native && d.native.text ? `<p class="gx-native"><span lang="${/\(Assamese\)/.test(d.native.script || '') ? 'as' : 'und'}" class="gx-beng">${esc(d.native.text)}</span> <span class="gx-check">to be checked by a speaker</span></p>` : '';
    const ev = /2027/.test(d.label) && d.type === 'event' ? '<p class="gx-note gx-caveat">Subject to suitable sponsorship.</p>' : '';
    return `<p class="gx-type">${swatch(n.cls)}${esc(d.type)}</p>
<h3 class="gx-title" tabindex="-1">${esc(d.label)}</h3>${nat}${ev}
${d.note ? `<p class="gx-note">${txt(d.note)}</p>` : ''}${d.when ? `<p class="gx-note">When: ${txt(d.when)}</p>` : ''}
${ls.length ? `<h4>Connections (${ls.length})</h4><ul class="gx-conn">${ls.map((l) => connItem(l, n.name)).join('')}</ul>` : ''}
${described.length ? `<h4>${d.type === 'source' ? 'Describes' : 'Described in'} (${described.length})</h4><ul class="gx-conn">${described.map((l) => connItem(l, n.name)).join('')}</ul>` : ''}
${sources.length ? `<h4>Sources</h4><ul class="gx-conn">${sources.map((s) => `<li>${srcLink(s, o.brief)}</li>`).join('')}</ul>` : ''}
${history.length ? `<p><button type="button" class="gx-btn" data-gx-act="back">Back to ${esc(byId[history[history.length - 1]].name)}</button></p>` : ''}`;
  }
  const EMPTY = `<p class="gx-empty">Choose a point, or a story above. On a keyboard: Tab between the points, Enter to choose one, Escape for the whole map. Hover a line to read its connection.</p><p class="gx-meta">${g.nodes.length} points, ${g.edges.length} connections, read ${esc(g.date_read)}. ${txt(g.note)}</p>`;
  function edgeCard(x) {
    return `<p class="gx-type">Connection</p><p class="gx-sentence"><button type="button" class="gx-link" data-gx-node="${esc(x.a.id)}">${esc(x.a.name)}</button> <span class="gx-relw">${txt(cleanRel(x.e.relation))}</span> <button type="button" class="gx-link" data-gx-node="${esc(x.b.id)}">${esc(x.b.name)}</button></p><p>Source: ${srcLink(x.e.source, o.brief)}</p>${x.e.relation === 'exploring tradition' ? `<p class="gx-caveat">${esc(EXPLORE_NOTE)}</p>` : ''}`;
  }

  // ----- actions -----
  function setHash(h) { if (!o.hash) return; try { history_replace(h); } catch { /* sandboxed */ } }
  function history_replace(h) { const u = location.pathname + location.search + (h ? '#' + h : ''); window.history.replaceState(null, '', u); }
  function select(id, { keepHistory = false, fromKey = false } = {}) {
    if (!byId[id]) return;
    stopStory(false);
    const n = byId[id];
    if (!visibleClass[n.cls]) { visibleClass[n.cls] = true; root.querySelector(`.gx-filters input[value="${n.cls}"]`).checked = true; alpha = Math.max(alpha, 0.3); }
    if (focus && focus !== id && !keepHistory) history.push(focus);
    if (history.length > 20) history.shift();
    mode = 'focus'; focus = id; apply();
    panel.innerHTML = detail(id);
    const k = g.links[id].filter((l) => visible(byId[l.other])).length;
    say(`${n.name} chosen: ${plural(k, 'connection')}, shown around it. Tab moves through them; Escape returns to the whole map.`);
    if (fromKey) n.el.focus({ preventScroll: true });
    setHash('focus=' + id);
    o.onSelect?.(id);
  }
  function overview({ announce = true } = {}) {
    stopStory(false); const was = focus; mode = 'overview'; focus = null; history = []; alpha = Math.max(alpha, 0.08); apply();
    panel.innerHTML = EMPTY; setHash('');
    if (announce) say('The whole map.');
    if (was && byId[was].role === 'on') byId[was].el.focus({ preventScroll: true });
  }
  function startStory(sid, i = 0) {
    const s = stories.find((x) => x.id === sid); if (!s) return;
    story = { s, i: Math.max(0, Math.min(i, s.steps.length - 1)) }; mode = 'story'; focus = null; history = [];
    for (const b of root.querySelectorAll('[data-gx-story]')) b.setAttribute('aria-pressed', String(b.dataset.gxStory === sid));
    caption.hidden = false; playing = !reduced; showStep(true);
  }
  function showStep(first = false) {
    const { s, i } = story; const st = s.steps[i];
    apply();
    $('[data-gxr="story-name"]').textContent = s.title;
    $('[data-gxr="step-n"]').textContent = `${i + 1} of ${s.steps.length}`;
    $('[data-gxr="step-title"]').textContent = st.title;
    const pairs = st.path ? st.path.slice(1).map((b, j) => [st.path[j], b]) : (st.edges || []);
    const facts = []; for (const [a, b] of pairs) for (const x of edgesBetween[edgeKey(a, b)] || []) facts.push(x);
    $('[data-gxr="step-body"]').innerHTML = `<p class="gx-cap">${txt(st.text)}</p>${facts.length ? `<details class="gx-factbox"${factsOpen ?? !narrow ? ' open' : ''}><summary>${facts.length === 1 ? 'The connection and its source' : `The ${facts.length} connections and their sources`}</summary><ul class="gx-facts">${facts.map((x) => `<li><strong>${esc(x.a.name)}</strong> ${txt(cleanRel(x.e.relation))} <strong>${esc(x.b.name)}</strong> <span class="gx-via">(${srcLink(x.e.source, o.brief)})</span></li>`).join('')}</ul></details>` : ''}`;
    $('.gx-factbox')?.addEventListener('toggle', (ev) => { factsOpen = ev.target.open; });
    root.querySelector('[data-gx-act="prev"]').disabled = i === 0;
    root.querySelector('[data-gx-act="next"]').textContent = i === s.steps.length - 1 ? 'Finish' : 'Next';
    const pb = root.querySelector('[data-gx-act="play"]'); pb.hidden = reduced; pb.textContent = playing ? 'Pause' : 'Play'; pb.setAttribute('aria-pressed', String(!playing));
    panel.innerHTML = `<p class="gx-empty">Story: ${esc(s.title)}. Choose any point to leave the story and explore from there.</p>`;
    setHash(`story=${s.id}&step=${i + 1}`);
    schedule();
    if (first) $('[data-gxr="step-title"]').focus({ preventScroll: true });
  }
  function schedule() {
    clearTimeout(timer); const bar = $('[data-gxr="bar"]');
    bar.style.animation = 'none'; void bar.offsetWidth;
    if (!playing || !story) { bar.style.animation = 'none'; bar.style.width = '0'; return; }
    const st = story.s.steps[story.i]; const ms = 4200 + (st.text.split(' ').length * 140);
    bar.style.width = ''; bar.style.animation = `gx-bar ${ms}ms linear forwards`;
    timer = setTimeout(() => { if (!story) return; if (story.i < story.s.steps.length - 1) { story.i++; showStep(); } else { playing = false; showStep(); } }, ms);
  }
  function stopStory(toOverview = true) {
    if (!story) return; clearTimeout(timer); story = null; caption.hidden = true;
    for (const b of root.querySelectorAll('[data-gx-story]')) b.setAttribute('aria-pressed', 'false');
    if (toOverview) overview({ announce: false });
  }

  // ----- events -----
  root.addEventListener('click', (ev) => {
    const t = ev.target;
    const nb = t.closest('[data-gx-node]'); if (nb) { select(nb.dataset.gxNode, { fromKey: true }); if (nb.closest('.gx-text, .gx-results')) stage.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }); qList.textContent = ''; return; }
    const sb = t.closest('[data-gx-story]'); if (sb) { startStory(sb.dataset.gxStory); return; }
    const act = t.closest('[data-gx-act]')?.dataset.gxAct;
    if (act === 'back') { const id = history.pop(); select(id, { keepHistory: true, fromKey: true }); return; }
    if (act && story) {
      if (act === 'prev' && story.i > 0) { story.i--; showStep(); }
      else if (act === 'next') { if (story.i < story.s.steps.length - 1) { story.i++; showStep(); } else { const sid = story.s.id; stopStory(); root.querySelector(`[data-gx-story="${sid}"]`)?.focus(); } }
      else if (act === 'play') { playing = !playing; showStep(); }
      else if (act === 'end') { const sid = story.s.id; stopStory(); root.querySelector(`[data-gx-story="${sid}"]`)?.focus(); }
      return;
    }
    if (t === whole) { overview(); return; }
    const node = t.closest('.gx-node'); if (node) { select(node.dataset.id); return; }
    const eh = t.closest('.gx-ehit'); if (eh) { const x = E[+eh.dataset.i]; panel.innerHTML = edgeCard(x); say(`${x.a.name} ${cleanRel(x.e.relation)} ${x.b.name}. Source: ${srcName(x.e.source)}.`); return; }
    if (t.classList.contains('gx-bg') && mode === 'focus') overview();
  });
  svg.addEventListener('keydown', (ev) => {
    const node = ev.target.closest('.gx-node'); if (!node) return;
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select(node.dataset.id, { fromKey: true }); }
    else if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(ev.key)) {
      ev.preventDefault(); const list = [...L.nodes.querySelectorAll('.gx-node[tabindex="0"]')]; const i = list.indexOf(node);
      const j = (i + (ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length; list[j]?.focus();
    }
  });
  root.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape') return;
    if (ev.target === qIn && qIn.value) { qIn.value = ''; qList.textContent = ''; qN.textContent = ''; return; }
    if (story) { const sid = story.s.id; stopStory(); root.querySelector(`[data-gx-story="${sid}"]`)?.focus(); }
    else if (mode === 'focus') overview();
  });
  svg.addEventListener('focusin', (ev) => { const node = ev.target.closest('.gx-node'); kbd = node ? byId[node.dataset.id] : null; if (mode === 'overview') { hot(kbd); kick(); } });
  svg.addEventListener('focusout', () => { kbd = null; if (mode === 'overview') { hot(null); kick(); } });
  function hot(n) { for (const x of E) x.line.classList.toggle('is-hot', !!n && (x.a === n || x.b === n)); }
  svg.addEventListener('pointerover', (ev) => {
    const node = ev.target.closest('.gx-node'); const eh = ev.target.closest('.gx-ehit');
    if (node) { hover = byId[node.dataset.id]; if (mode === 'overview') { hot(hover); kick(); } }
    if (eh) { const x = E[+eh.dataset.i]; x.line.classList.add('is-hot'); tip.innerHTML = `<strong>${esc(x.a.name)}</strong> ${txt(cleanRel(x.e.relation))} <strong>${esc(x.b.name)}</strong><br><span>${esc(srcName(x.e.source))}: choose the line for the link</span>`; tip.hidden = false; }
  });
  svg.addEventListener('pointermove', (ev) => { if (tip.hidden) return; const r = stage.getBoundingClientRect(); const x = ev.clientX - r.left, y = ev.clientY - r.top; tip.style.left = Math.min(x + 14, r.width - tip.offsetWidth - 4) + 'px'; tip.style.top = (y + 18 + tip.offsetHeight > r.height ? y - tip.offsetHeight - 10 : y + 18) + 'px'; });
  svg.addEventListener('pointerout', (ev) => {
    const node = ev.target.closest('.gx-node'); const eh = ev.target.closest('.gx-ehit');
    if (node) { hover = null; if (mode === 'overview') { hot(kbd); kick(); } }
    if (eh) { E[+eh.dataset.i].line.classList.remove('is-hot'); tip.hidden = true; }
  });
  root.querySelector('.gx-filters').addEventListener('change', (ev) => {
    const c = ev.target.value; visibleClass[c] = ev.target.checked; alpha = Math.max(alpha, 0.5);
    if (mode === 'focus' && !visible(byId[focus])) overview({ announce: false }); else apply();
    const shown = N.filter(visible).length; say(`${CLASSES.find((x) => x.id === c).name} ${ev.target.checked ? 'shown' : 'hidden'}: ${shown} points on the map.`);
  });
  root.querySelector('.gx-lens').addEventListener('change', (ev) => {
    lens = ev.target.value; if (lens === 'links') alpha = Math.max(alpha, 0.25);
    if (mode !== 'overview') overview({ announce: false }); else apply();
    say(lens === 'links' ? 'Arranged by connections.' : lens === 'kind' ? 'Arranged in groups by kind.' : 'Arranged in groups by the source each point comes from.');
  });
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function search() {
    const q = norm(qIn.value.trim()); qList.textContent = '';
    if (!q) { qN.textContent = ''; return []; }
    const hits = N.filter((n) => norm(n.d.label).includes(q) || (n.d.native?.text || '').includes(qIn.value.trim())).sort((a, b) => (norm(a.name).startsWith(q) ? 0 : 1) - (norm(b.name).startsWith(q) ? 0 : 1) || b.deg - a.deg);
    qList.innerHTML = hits.slice(0, 8).map((n) => `<li><button type="button" class="gx-hitbtn" data-gx-node="${esc(n.id)}">${swatch(n.cls)}${esc(n.name)} <span class="gx-via">${esc(n.d.type)}</span></button></li>`).join('');
    qN.textContent = hits.length ? `${plural(hits.length, 'match')}${hits.length > 8 ? ', the first 8 shown' : ''}. Enter chooses the first.` : 'No match.';
    return hits;
  }
  qIn.addEventListener('input', search);
  qIn.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); const h = search(); if (h[0]) { select(h[0].id, { fromKey: true }); qList.textContent = ''; } } else if (ev.key === 'ArrowDown') { const b = qList.querySelector('button'); if (b) { ev.preventDefault(); b.focus(); } } });
  qList.addEventListener('keydown', (ev) => { const bs = [...qList.querySelectorAll('button')]; const i = bs.indexOf(document.activeElement); if (ev.key === 'ArrowDown' && i < bs.length - 1) { ev.preventDefault(); bs[i + 1].focus(); } if (ev.key === 'ArrowUp') { ev.preventDefault(); (i > 0 ? bs[i - 1] : qIn).focus(); } });

  // ----- the text version: the same data, as lists -----
  $('[data-gxr="text"]').innerHTML = `<p class="gx-meta">${g.nodes.length} points and ${g.edges.length} connections. Choose a name to show it on the diagram.</p>` + ORDER.map((c) => {
    const ns = N.filter((n) => n.cls === c).sort((a, b) => a.name.localeCompare(b.name)); if (!ns.length) return '';
    return `<details class="gx-tgroup"><summary>${swatch(c)}${esc(CLASSES.find((x) => x.id === c).name)} <span class="gx-count">${ns.length}</span></summary><ul class="gx-tlist">${ns.map((n) => `<li><button type="button" class="gx-link" data-gx-node="${esc(n.id)}">${esc(n.d.label)}</button> <span class="gx-via">${esc(n.d.type)}</span><ul class="gx-conn">${g.links[n.id].filter((l) => l.dir === 'out').map((l) => `<li>${txt(cleanRel(l.e.relation))} ${esc(byId[l.other].name)} <span class="gx-via">(${srcLink(l.e.source, o.brief)})</span></li>`).join('')}</ul></li>`).join('')}</ul></details>`;
  }).join('');

  // ----- size, theme, motion -----
  const measure = () => { const w = Math.round(stage.clientWidth); if (w && Math.abs(w - W) > 1) { W = w; fit = null; apply(); } };
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null; ro?.observe(stage);
  const onMotion = () => { reduced = o.reduced ?? mq.matches; if (reduced) { playing = false; if (story) showStep(); } };
  mq.addEventListener?.('change', onMotion);
  document.fonts?.ready.then(() => { widths.clear(); for (const n of N) n.labKey = ''; kick(); });
  measure(); if (!W) { W = 800; apply(); }
  if (narrow) $('.gx-more').open = false;
  panel.innerHTML = EMPTY;
  const h = o.hash ? new URLSearchParams(location.hash.slice(1)) : new URLSearchParams();
  if (h.get('story')) startStory(h.get('story'), (+h.get('step') || 1) - 1); else if (h.get('focus') && byId[h.get('focus')]) select(h.get('focus'));

  return {
    select: (id) => select(id), story: (id, step = 1) => startStory(id, step - 1), overview: () => overview(),
    lens: (v) => { const r = root.querySelector(`.gx-lens input[value="${v}"]`); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } },
    filter: (cls, on) => { const c = root.querySelector(`.gx-filters input[value="${cls}"]`); if (c && c.checked !== !!on) { c.checked = !!on; c.dispatchEvent(new Event('change', { bubbles: true })); } },
    get state() { return { mode, focus, lens, story: story && { id: story.s.id, step: story.i + 1 }, visible: { ...visibleClass } }; },
    destroy: () => { cancelAnimationFrame(raf); clearTimeout(timer); ro?.disconnect(); mq.removeEventListener?.('change', onMotion); root.innerHTML = ''; root.classList.remove('gx', 'gx-narrow'); },
  };
}

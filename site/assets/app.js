// Reads the site's data files at run time (same origin, no other requests) and renders them with assets/render.js:
// the text blocks are refreshed from the live files, and the data map and the home page's small map are drawn.
// Without JavaScript the page keeps the text baked in by tools/site_build.mjs from the same files.
import * as R from './render.js';

const cache = {};
const load = (name) => (cache[name] ||= fetch(`/data/${name}.json`, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null));

const RENDER = {
  event: async () => R.renderEvent(await load('event')),
  languages: async () => R.renderLanguages(await load('languages')),
  'graph-list': async () => R.renderGraphList(await load('graph')),
  making: async () => R.renderMaking(await load('making')),
  'transcript-film': async () => { const f = await load('film'); return f && R.renderTranscript(f.scenes); },
  'transcript-making': async () => { const m = await load('making'); return m && R.renderTranscript(m.transcript); },
  'names-for': async (el) => R.renderNamesFor(await load('languages'), el.dataset.name),
  sources: async () => { const [sources, film, making, event, languages, graph] = await Promise.all(['sources', 'film', 'making', 'event', 'languages', 'graph'].map(load)); return sources && R.renderSources({ sources, film, making, event, languages, graph }); },
};
for (const el of document.querySelectorAll('[data-render]')) {
  const f = RENDER[el.dataset.render];
  if (f) f(el).then((html) => { if (html) el.innerHTML = html; }).catch(() => {});
}

// ---------- layout: a small seeded force simulation, the same result on every load ----------
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const ORDER = R.CLASSES.map((c) => c.id);
function layout(nodes, edges, W, H, boxW) {
  const rand = rng(97);
  const n = nodes.length, idx = Object.fromEntries(nodes.map((d, i) => [d.id, i]));
  const P = nodes.map((d) => { const a = (ORDER.indexOf(R.classOf(d.type)) / ORDER.length) * 2 * Math.PI + rand() * 0.8; const r = 0.25 + rand() * 0.2; return { x: W / 2 + Math.cos(a) * W * r, y: H / 2 + Math.sin(a) * H * r, vx: 0, vy: 0 }; });
  const E = edges.map((e) => [idx[e.from], idx[e.to]]).filter(([a, b]) => a != null && b != null);
  const deg = new Array(n).fill(0); E.forEach(([a, b]) => { deg[a]++; deg[b]++; });
  const area = W * H, k = Math.sqrt(area / Math.max(n, 1)) * 0.9;
  for (let it = 0, T = W / 8; it < 420; it++, T *= 0.988) {
    for (let i = 0; i < n; i++) { P[i].vx = 0; P[i].vy = 0; }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      let dx = P[i].x - P[j].x, dy = (P[i].y - P[j].y) * 1.6; let d2 = dx * dx + dy * dy || 0.01; const f = (k * k) / d2;
      P[i].vx += dx * f; P[i].vy += dy * f; P[j].vx -= dx * f; P[j].vy -= dy * f;
    }
    for (const [a, b] of E) { const dx = P[a].x - P[b].x, dy = P[a].y - P[b].y; const d = Math.sqrt(dx * dx + dy * dy) || 0.01; const f = d / k / 1.4; P[a].vx -= dx * f; P[a].vy -= dy * f; P[b].vx += dx * f; P[b].vy += dy * f; }
    for (let i = 0; i < n; i++) {
      P[i].vx += (W / 2 - P[i].x) * 0.02; P[i].vy += (H / 2 - P[i].y) * 0.03;
      const v = Math.sqrt(P[i].vx ** 2 + P[i].vy ** 2) || 1; const s = Math.min(v, T) / v;
      P[i].x += P[i].vx * s; P[i].y += P[i].vy * s;
    }
  }
  // Fit into the box, leaving room for labels on the right.
  const xs = P.map((p) => p.x), ys = P.map((p) => p.y); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const padL = 26, padR = W < 600 ? 40 : 160, padY = 26;
  const Q = P.map((p) => ({ x: padL + ((p.x - x0) / (x1 - x0 || 1)) * (W - padL - padR), y: padY + ((p.y - y0) / (y1 - y0 || 1)) * (H - 2 * padY) }));
  // Keep labels apart: each point owns a box (its mark plus its label); overlapping boxes push each other away.
  const bw = nodes.map((d, i) => boxW[i]), bh = 26;
  for (let it = 0; it < 600; it++) {
    let moved = false;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = Q[i], b = Q[j];
      const ox = Math.min(a.x - 14 + bw[i] + 14, b.x - 14 + bw[j] + 14) - Math.max(a.x - 14, b.x - 14);
      const oy = Math.min(a.y + bh / 2, b.y + bh / 2) - Math.max(a.y - bh / 2, b.y - bh / 2);
      if (ox <= 0 || oy <= 0) continue;
      moved = true;
      if (oy < ox) { const s2 = (oy / 2 + 0.5) * (a.y <= b.y ? 1 : -1); a.y -= s2; b.y += s2; }
      else { const s2 = (ox / 2 + 0.5) * (a.x <= b.x ? 1 : -1); a.x -= s2 * 0.5; b.x += s2 * 0.5; a.y -= Math.sign(a.y - b.y || 1) * 2; }
    }
    for (let i = 0; i < n; i++) { Q[i].x = Math.max(padL, Math.min(W - Math.max(bw[i] - 14, 14) - 6, Q[i].x)); Q[i].y = Math.max(padY, Math.min(H - padY, Q[i].y)); }
    if (!moved) break;
  }
  return Q;
}
const KEY = new Set(['tradition', 'community', 'language']);
const SHAPE = Object.fromEntries(R.CLASSES.map((c) => [c.id, c.shape]));

function drawSvg(g, { W, H, showSources, interactive, labels }) {
  const nodes = g.nodes.filter((d) => showSources || d.type !== 'source');
  const ids = new Set(nodes.map((d) => d.id));
  const edges = g.edges.filter((e) => ids.has(e.from) && ids.has(e.to));
  const showsLabel = (d) => { const c = R.classOf(d.type); return labels === 'all' || (labels === 'key' && KEY.has(c)) || (labels === 'core' && (c === 'tradition' || c === 'community')); };
  const boxW = nodes.map((d) => 28 + (showsLabel(d) ? 6 + R.shortLabel(d.label).length * 8.6 : 0));
  const pos = layout(nodes, edges, W, H, boxW); const at = Object.fromEntries(nodes.map((d, i) => [d.id, pos[i]]));
  const lines = edges.map((e) => `<line class="edge" data-a="${R.esc(e.from)}" data-b="${R.esc(e.to)}" x1="${at[e.from].x.toFixed(1)}" y1="${at[e.from].y.toFixed(1)}" x2="${at[e.to].x.toFixed(1)}" y2="${at[e.to].y.toFixed(1)}"/>`).join('');
  const order = [...nodes].sort((a, b) => ORDER.indexOf(R.classOf(a.type)) - ORDER.indexOf(R.classOf(b.type)) || a.label.localeCompare(b.label));
  const items = order.map((d) => {
    const c = R.classOf(d.type), p = at[d.id], r = KEY.has(c) ? 11 : c === 'source' ? 6 : 8;
    const conn = g.links[d.id].length;
    const show = showsLabel(d);
    const a11y = interactive ? ` tabindex="0" role="button" aria-pressed="false" aria-label="${R.esc(R.shortLabel(d.label))}, ${R.esc(d.type)}, ${conn} connection${conn === 1 ? '' : 's'}"` : '';
    return `<g class="node node-${c}${show ? ' show-label' : ''}${KEY.has(c) ? ' is-key' : ''}" data-id="${R.esc(d.id)}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"${a11y}>${interactive ? '<circle class="hit" r="22"/>' : ''}${R.shapePath(SHAPE[c], r, `shape n-${c}`)}<text class="label" x="${r + 6}" y="5">${R.esc(R.shortLabel(d.label))}</text></g>`;
  }).join('');
  return `<svg class="graph" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"${interactive ? ' role="group" aria-label="Data map: use Tab to move between points, Enter to choose one"' : ` role="img" aria-label="A small view of the data map: ${nodes.length} points and ${edges.length} connections. The data map page has the full, accessible version."`}><g class="edges">${lines}</g><g class="nodes">${items}</g></svg>`;
}

// ---------- the data map page ----------
const mapEl = document.querySelector('[data-map]');
if (mapEl) {
  const panel = document.querySelector('[data-map-panel]');
  const tools = document.querySelector('[data-map-tools]');
  const toggle = document.querySelector('[data-show-sources]');
  let g = null, selected = null, lastW = 0;
  const select = (id, focus = false) => {
    selected = id;
    const svg = mapEl.querySelector('svg');
    if (svg) {
      svg.classList.toggle('has-selection', !!id);
      const near = new Set(id ? g.links[id].map((l) => l.other) : []);
      for (const n of svg.querySelectorAll('.node')) { const on = n.dataset.id === id; n.classList.toggle('is-selected', on); n.classList.toggle('is-near', near.has(n.dataset.id)); n.setAttribute('aria-pressed', String(on)); }
      for (const e of svg.querySelectorAll('.edge')) e.classList.toggle('is-on', !!id && (e.dataset.a === id || e.dataset.b === id));
      if (focus) svg.querySelector(`.node[data-id="${CSS.escape(id)}"]`)?.focus();
    }
    panel.innerHTML = id ? R.nodeDetail(g, id, { buttons: true }) : '<p class="panel-empty">Choose a point on the diagram, or use Tab to move between points and Enter to choose one.</p>';
  };
  const draw = () => {
    const W = Math.round(mapEl.clientWidth); if (!W) return; lastW = W;
    const H = Math.round(W < 600 ? W * 1.5 : Math.max(W * 0.95, 760));
    mapEl.innerHTML = drawSvg(g, { W, H, showSources: toggle.checked, interactive: true, labels: W >= 760 ? 'all' : 'key' });
    if (selected) select(selected);
  };
  load('graph').then((G) => {
    if (!G) return;
    g = R.prepareGraph(G); tools.hidden = false; draw();
    mapEl.addEventListener('click', (e) => { const n = e.target.closest('.node'); if (n) select(n.dataset.id); });
    mapEl.addEventListener('keydown', (e) => { const n = e.target.closest('.node'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(n.dataset.id); } });
    panel.addEventListener('click', (e) => { const b = e.target.closest('[data-node]'); if (b) { const id = b.dataset.node; if (g.byId[id]?.type === 'source' && !toggle.checked) { toggle.checked = true; draw(); } select(id, true); } });
    toggle.addEventListener('change', () => { if (!toggle.checked && g.byId[selected]?.type === 'source') selected = null; draw(); });
    document.querySelector('[data-map-reset]').addEventListener('click', () => select(null));
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (Math.abs(mapEl.clientWidth - lastW) > 40) draw(); }, 200); });
    document.addEventListener('designchange', () => setTimeout(() => { if (Math.abs(mapEl.clientWidth - lastW) > 40) draw(); }, 50));
  });
}

// ---------- the small map on the home page ----------
const mini = document.querySelector('[data-minimap]');
if (mini) {
  let lastW = 0, g = null;
  const draw = () => { const W = Math.round(mini.clientWidth); if (!W || !g) return; lastW = W; const atlas = document.documentElement.dataset.design === 'atlas'; const H = Math.round(W < 600 ? W * 0.9 : W * (atlas ? 0.9 : 0.56)); mini.innerHTML = drawSvg(g, { W, H, showSources: false, interactive: false, labels: W < 600 ? 'none' : 'core' }); };
  load('graph').then((G) => { if (!G) return; g = R.prepareGraph(G); draw(); });
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (Math.abs(mini.clientWidth - lastW) > 40) draw(); }, 200); });
  document.addEventListener('designchange', () => setTimeout(draw, 50));
}

// A seeded force layout for the cell's research graph (data.js, written by make-data.mjs). Pure: the same graph,
// box and options always give the same picture, in any browser or in node, so a film frame and a web page agree.
// No DOM and no three.js: the film scene (scene.js) uses it once in create(); a web explorer can call it the same way
// and draw the result with SVG or a canvas. Apache-2.0. By the ssc-graph block agent (account A), 1 Dec 2026.

export function prng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// G: { nodes: [[id, type, cls, short, label, lon, lat, source]], edges: [[from, to, relation, source]] }
// opt.box: { x0, y0, x1, y1 } in pixels; the layout fills it.
// opt.pin: { id: [fx, fy] } nodes held at a fraction of the box (the story's anchors).
// opt.pull: { id: [fx, fy, strength] } nodes drawn gently towards a point.
// opt.geo(lon, lat) -> [fx, fy] or null: places with a map point lean towards it (schematic, not a map).
// opt.radius(i) -> pixels of room a node needs (more for a node that will carry a label).
// opt.length(edge) -> rest length of an edge in pixels.
// Returns { x, y, z } (Float64Arrays; z is a seeded depth in -1..1 for parallax and fog).
export function layoutGraph(G, opt) {
  const N = G.nodes.length, { x0, y0, x1, y1 } = opt.box, W = x1 - x0, H = y1 - y0, cx = x0 + W / 2, cy = y0 + H / 2;
  const rnd = prng(opt.seed ?? 97159), iters = opt.iterations ?? 520;
  const x = new Float64Array(N), y = new Float64Array(N), z = new Float64Array(N);
  const id = G.nodes.map((n) => n[0]), at = new Map(id.map((s, i) => [s, i]));
  const pin = new Map(Object.entries(opt.pin || {}).filter(([k]) => at.has(k)).map(([k, v]) => [at.get(k), v]));
  const pull = new Map(Object.entries(opt.pull || {}).filter(([k]) => at.has(k)).map(([k, v]) => [at.get(k), v]));
  const geo = G.nodes.map((n) => (opt.geo && n[5] != null ? opt.geo(n[5], n[6]) : null));
  const rad = G.nodes.map((n, i) => (opt.radius ? opt.radius(i, n) : 14));
  // start: pinned and mapped nodes where they belong, the rest near the neighbour that is placed, else scattered
  for (let i = 0; i < N; i++) { const p = pin.get(i) || geo[i] || [0.3 + 0.4 * rnd(), 0.3 + 0.4 * rnd()]; x[i] = x0 + p[0] * W + (rnd() - 0.5) * 20; y[i] = y0 + p[1] * H + (rnd() - 0.5) * 20; z[i] = rnd() * 2 - 1; }
  const adj = G.nodes.map(() => []); for (const e of G.edges) { adj[e[0]].push(e[1]); adj[e[1]].push(e[0]); }
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < N; i++) if (!pin.has(i) && !geo[i]) {
    const nb = adj[i].filter((j) => pin.has(j) || geo[j]); if (nb.length) { const j = nb[Math.floor(rnd() * nb.length)]; x[i] = x[j] + (rnd() - 0.5) * 60; y[i] = y[j] + (rnd() - 0.5) * 60; }
  }
  // Fruchterman-Reingold: every pair repels (k*k/d), every edge attracts (d*d/k, scaled by its rest length), and the
  // step cools; k is the spacing the box can afford, so the graph fills its box whatever its shape
  const len = G.edges.map((e) => (opt.length ? opt.length(e) : 60));
  const k = Math.sqrt(W * H / N) * (opt.spread ?? 0.95), k2 = k * k;
  for (let it = 0; it < iters; it++) {
    const a = 1 - it / iters, temp = (0.6 + 40 * a * a) ;
    const fx = new Float64Array(N), fy = new Float64Array(N);
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      let dx = x[i] - x[j], dy = y[i] - y[j], d2 = dx * dx + dy * dy;
      if (d2 < 0.01) { dx = rnd() - 0.5; dy = rnd() - 0.5; d2 = dx * dx + dy * dy; }
      const d = Math.sqrt(d2), room = rad[i] + rad[j];
      let f = d < 3 * k ? k2 / d * 0.35 * (1 - d / (3 * k)) : 0; // short-ranged, so the crowd does not press on the walls
      if (d < room) f += (room - d) * 3;      // nobody sits on anybody
      fx[i] += dx / d * f; fy[i] += dy / d * f; fx[j] -= dx / d * f; fy[j] -= dy / d * f;
    }
    G.edges.forEach((e, q) => { const i = e[0], j = e[1]; const dx = x[j] - x[i], dy = y[j] - y[i], d = Math.hypot(dx, dy) || 1, f = d * d / len[q] * 0.35 - (d < len[q] * 0.6 ? (len[q] * 0.6 - d) : 0);
      fx[i] += dx / d * f; fy[i] += dy / d * f; fx[j] -= dx / d * f; fy[j] -= dy / d * f; });
    for (let i = 0; i < N; i++) {
      const gr = opt.gravity ?? 0.1; fx[i] += (cx - x[i]) * gr; fy[i] += (cy - y[i]) * gr * (W / H);
      const g = geo[i]; if (g) { const gs = opt.geoStrength ?? 0.25; fx[i] += (x0 + g[0] * W - x[i]) * gs; fy[i] += (y0 + g[1] * H - y[i]) * gs; }
      const p = pull.get(i); if (p) { fx[i] += (x0 + p[0] * W - x[i]) * p[2] * 20; fy[i] += (y0 + p[1] * H - y[i]) * p[2] * 20; }
      const m = rad[i] * 0.6; // walls: the box is a hard edge, with a little room for the node itself
      if (x[i] < x0 + m) fx[i] += (x0 + m - x[i]) * 8; if (x[i] > x1 - m) fx[i] -= (x[i] - x1 + m) * 8;
      if (y[i] < y0 + m) fy[i] += (y0 + m - y[i]) * 8; if (y[i] > y1 - m) fy[i] -= (y[i] - y1 + m) * 8;
      const sp = Math.hypot(fx[i], fy[i]) || 1, step = Math.min(sp, temp);
      if (pin.has(i)) { const q = pin.get(i); x[i] = x0 + q[0] * W; y[i] = y0 + q[1] * H; } else { x[i] += fx[i] / sp * step; y[i] += fy[i] / sp * step; }
    }
  }
  for (let i = 0; i < N; i++) { x[i] = Math.min(x1, Math.max(x0, x[i])); y[i] = Math.min(y1, Math.max(y0, y[i])); }
  return { x, y, z };
}

// The neighbours of a node, for an explorer's "light this one" (the same rule the scene uses for its beats).
export function neighbours(G, i) { const out = []; G.edges.forEach((e, k) => { if (e[0] === i) out.push([e[1], k]); else if (e[1] === i) out.push([e[0], k]); }); return out; }

// A bridge London already knows: a scene block for film 5, "From the Brahmaputra to the Thames" (beat "The bridge").
// Two rivers as two lines of light, in the same light as ssc3-river's: the Mississippi, running north to south with the
// broad, uneven bends of a lowland river, and the Brahmaputra, running east to west with its braided channels.
// Between them stand two stations of a story, set out in the order it happened, not as a map: 1928, London, a small
// empty stage drawn in line (Show Boat, Drury Lane; no performer), and the early 1950s, New York, a quiet point.
// 0 to 4.4 s: the two rivers draw themselves and are named; "A song from Assam already shares a river with a song London
//   audiences know".
// 4.4 to 9.4 s: a light gathers on the Mississippi and is carried in an arc to London; the stage's footlights come on.
// 9.4 to 13.6 s: the light is carried on to New York, where Bhupen Hazarika meets Paul Robeson.
// 13.6 to 20 s: the light is carried across to the Brahmaputra, lands, and spreads along it both ways as small lights;
//   "Bistirno Parore" and its Hindi version, "O Ganga Behti Ho Kyun", are named. The whole line of light holds.
// Songs are named only, as words. Nothing here is notation, a waveform or a rhythm: the rivers' bends are irregular,
// the light moves on smooth arcs, and nothing pulses in time. No person is pictured; the light is the song's spirit.
// Words only from film5/claims.md (claims 6 to 9). A lab scene component (see ../../lab/harness.js for the contract).
// render(t) is a pure function of t; the only randomness is a seeded PRNG used once in create.
// Apache-2.0. By cl-1.productions.ssc (r5-bridge), for film 5.
const SRC = { url: 'https://sevensistersconservatoire.org/get-involved/preparations/#london', title: 'Road to May 2027: A bridge London already knows', publisher: 'Seven Sisters Conservatoire' };
export const meta = {
  id: 'r5-bridge',
  title: 'A bridge London already knows: Mississippi to Brahmaputra',
  beat: 'The Mississippi and the Brahmaputra draw themselves as two lines of light (0 to 4.4 s); a light is carried from the Mississippi to an empty stage, London 1928 (4.4 to 9.4 s), on to New York, early 1950s (9.4 to 13.6 s), and across to the Brahmaputra, where it spreads both ways as "Bistirno Parore" is named (13.6 to 20 s).',
  seconds: 20,
  sources: [
    { claim: 'Paul Robeson made "Ol\' Man River" famous, singing it in London in Show Boat at Drury Lane in 1928 (film 5 claim 6; the page\'s sources: Wikipedia, The Assam Tribune)', ...SRC },
    { claim: 'In New York in the early 1950s, Bhupen Hazarika met Robeson, who became a lasting influence (film 5 claim 7)', ...SRC },
    { claim: 'Hazarika\'s "Bistirno Parore" takes the theme and spirit of Robeson\'s song from the Mississippi to the Brahmaputra; its Hindi version is "O Ganga Behti Ho Kyun" (film 5 claim 8; titles only: no lyrics, no recording, no imitation)', ...SRC },
    { claim: 'A song from Assam already shares a river with a song London audiences know (film 5 claim 9)', ...SRC },
    { claim: 'The courses of the Mississippi and the Brahmaputra, drawn schematically; the stations are set out in time order, not as a map', url: 'https://en.wikipedia.org/wiki/Brahmaputra_River', title: 'Brahmaputra River', publisher: 'Wikipedia' },
  ],
};

// ---- the words, exactly (film5/claims.md, claims 6 to 9); per beat, landscape lines then portrait lines ----
const W = {
  beats: [
    { at: 0.4, out: 4.2, land: [['A song from Assam already shares a river', 34, 600, 'p'], ['with a song London audiences know', 34, 600, 'p']],
      port: [['A song from Assam', 38, 600, 'p'], ['already shares a river', 38, 600, 'p'], ['with a song London', 38, 600, 'p'], ['audiences know', 38, 600, 'p']] },
    { at: 4.8, out: 9.1, land: [['Paul Robeson sings “Ol’ Man River” in London', 34, 600, 'p'], ['Show Boat, Drury Lane', 28, 400, 's']],
      port: [['Paul Robeson sings', 38, 600, 'p'], ['“Ol’ Man River” in London', 38, 600, 'p'], ['Show Boat, Drury Lane', 30, 400, 's']] },
    { at: 9.7, out: 13.5, land: [['Bhupen Hazarika meets Paul Robeson', 34, 600, 'p'], ['who became a lasting influence', 28, 400, 's']],
      port: [['Bhupen Hazarika meets', 38, 600, 'p'], ['Paul Robeson', 38, 600, 'p'], ['who became a lasting influence', 30, 400, 's']] },
    { at: 14.0, out: 99, land: [['Bhupen Hazarika’s “Bistirno Parore”', 34, 600, 'p'], ['takes its theme and spirit from the Mississippi to the Brahmaputra', 28, 400, 's']],
      port: [['Bhupen Hazarika’s', 38, 600, 'p'], ['“Bistirno Parore”', 38, 600, 'p'], ['takes its theme and spirit from', 30, 400, 's'], ['the Mississippi to the Brahmaputra', 30, 400, 's']] },
  ],
  miss: 'Mississippi', brahma: 'Brahmaputra',
  y1928: '1928', london: 'London', y1950: 'Early 1950s', ny: 'New York',
  hindi: ['Hindi version:', '“O Ganga Behti Ho Kyun”'],
};

// ---- when things happen (seconds) ----
const T = { miss: [0.3, 2.6], brahma: [0.8, 3.4], gather: [3.6, 4.6], a: [4.6, 6.2], stage: [4.3, 5.6], foot: [5.9, 6.8],
  b: [9.5, 11.1], c: [13.7, 15.5], spread: [15.5, 17.6], end: 20 };

// The Brahmaputra, east to west (ssc3-river's schematic course: Sadiya, Dibrugarh, Majuli, Tezpur, Guwahati, Goalpara, Dhubri)
const BRAHMA = [[27.80, 95.66], [27.62, 95.25], [27.47, 94.90], [27.22, 94.52], [27.03, 94.26], [26.86, 93.96], [26.74, 93.55],
  [26.63, 93.05], [26.60, 92.78], [26.42, 92.25], [26.19, 91.75], [26.20, 91.20], [26.15, 90.66], [26.06, 90.30], [26.00, 89.96]];
// The Mississippi, north to south: [sideways offset, fraction down] of a few broad bends, unevenly spaced on purpose so
// that the line reads as a river and never as a wave or a rhythm
const MISS = [[0.04, 0], [0.20, 0.12], [0.22, 0.27], [0.02, 0.38], [-0.22, 0.48], [-0.26, 0.58], [-0.04, 0.70], [0.20, 0.80], [0.24, 0.91], [0.12, 1]];

// ---- layouts in pixels; words stay out of the top 8% and the bottom 26% ----
const LAY = {
  land: { W: 1280, H: 720, top: [640, 96], gap: 46,
    miss: { x: 205, y0: 222, y1: 448, amp: 40, label: [205, 486] },
    stage: { x: 500, y: 350, s: 1.12, labels: [[500, 436, 'y'], [500, 474, 'l']] },
    ny: { x: 760, y: 372, labels: [[760, 436, 'y'], [760, 474, 'l']] },
    brahma: { x0: 1240, x1: 870, y: 360, k: 1, label: [1055, 424], hindi: [[1055, 462], [1055, 496]] },
    // the carried light's three arcs, as cubic curves: [first control point, second control point]
    ctl: [[[300, 236], [380, 378]], [[600, 378], [680, 286]], [[850, 250], [960, 236]]], rlw: 1 },
  port: { W: 720, H: 1280, top: [360, 162], gap: 46,
    miss: { x: 160, y0: 366, y1: 586, amp: 34, label: [160, 624] },
    stage: { x: 520, y: 462, s: 1.05, labels: [[520, 548, 'y'], [520, 586, 'l']] },
    ny: { x: 190, y: 736, labels: [[190, 800, 'y'], [190, 838, 'l']] },
    brahma: { x0: 696, x1: 356, y: 744, k: 1, label: [526, 806], hindi: [[526, 846], [526, 882]] },
    ctl: [[[250, 396], [390, 486]], [[440, 560], [300, 690]], [[320, 752], [420, 690]]], rlw: 0.9 },
};

const FONT = '"SSC Inter", Inter, system-ui, sans-serif';
const PAPER = '#f3ead8', SECOND = '#c4cad8';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const AMBER = hex('#ffc857'), RIVER = hex('#d6dde8'), SILVER = hex(SECOND), PAPERC = hex(PAPER), WHITE = [255, 255, 255];
const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const s5 = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
function prng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function course(P, n) {
  const dense = [];
  for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 16; k++) { const u = k / 16;
      dense.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u * u + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u * u * u))); } }
  dense.push(P[P.length - 1]);
  const cum = [0]; for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const out = [], L = cum[cum.length - 1]; let j = 0;
  for (let i = 0; i < n; i++) { const d = L * i / (n - 1); while (j < cum.length - 2 && cum[j + 1] < d) j++; const k = (d - cum[j]) / ((cum[j + 1] - cum[j]) || 1);
    out.push([lerp(dense[j][0], dense[j + 1][0], k), lerp(dense[j][1], dense[j + 1][1], k)]); }
  return out;
}
const normals = (P) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [dy / d, -dx / d]; });
// a smooth cubic arc from a to b through two control points, sampled evenly by length
const arc = (a, b, [c1, c2], n) => { const P = [];
  for (let i = 0; i <= 100; i++) { const u = i / 100, v = 1 - u, k0 = v * v * v, k1 = 3 * v * v * u, k2 = 3 * v * u * u, k3 = u * u * u;
    P.push([0, 1].map((j) => k0 * a[j] + k1 * c1[j] + k2 * c2[j] + k3 * b[j])); }
  return course(P, n); };

export async function create({ canvas, THREE }) {
  try { await Promise.all([400, 600].map(async (wt) => { const f = new FontFace('SSC Inter', `url(${new URL(`../newsreel-desk/fonts/inter-latin-${wt}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(wt) }); await f.load(); document.fonts.add(f); })); } catch (e) { /* system sans */ }
  const rnd = prng(19281950);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(1); renderer.setClearColor(0x0b1420, 1);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
  const geo = new THREE.PlaneGeometry(2, 2), mat = new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false });
  const quad = new THREE.Mesh(geo, mat); quad.frustumCulled = false; scene.add(quad);
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  let texture = null, grainPat = null;
  const meas = document.createElement('canvas').getContext('2d');
  const font = (px, wt) => `${wt} ${px}px ${FONT}`;
  const fit = (s, px, wt, maxW) => { meas.font = font(px, wt); const w = meas.measureText(s).width; return w > maxW ? Math.floor(px * maxW / w) : px; };
  const grain = document.createElement('canvas'); grain.width = grain.height = 256;
  { const gg = grain.getContext('2d'), im = gg.createImageData(256, 256); for (let i = 0; i < im.data.length; i += 4) { const v = rnd() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } gg.putImageData(im, 0, 0); }

  // ---- per layout: both rivers, the oxbows, the three arcs of the carried light, the lights that settle on the Brahmaputra ----
  const NM = 200, NB = 260, NA = 120, G = {};
  for (const key of ['land', 'port']) {
    const L = LAY[key], M = L.miss, B = L.brahma;
    const miss = course(MISS.map(([o, f]) => [M.x + o * M.amp * 2, lerp(M.y0, M.y1, f)]), NM);
    const lon0 = BRAHMA[0][1], lon1 = BRAHMA[BRAHMA.length - 1][1], kx = (B.x1 - B.x0) / (lon1 - lon0);
    const lats = BRAHMA.map((p) => p[0]), latc = (Math.max(...lats) + Math.min(...lats)) / 2;
    const brahma = course(BRAHMA.map(([la, lo]) => [B.x0 + (lo - lon0) * kx, B.y - (la - latc) * Math.abs(kx) * 0.9]), NB), bn = normals(brahma);
    // braids: two side channels that part and meet at irregular places (fixed in create)
    const braids = [{ a: 6, f: 3.3, ph: 0.6 }, { a: 5, f: 4.7, ph: 2.9 }].map((b) => brahma.map((p, i) => { const s = i / (NB - 1);
      const o = b.a * Math.sin(s * b.f * 6.283 + b.ph) * (0.5 + 0.5 * Math.sin(s * 2.3 + b.ph * 1.7)) * sstep(s / 0.06) * sstep((1 - s) / 0.06);
      return [p[0] + bn[i][0] * o, p[1] + bn[i][1] * o]; }));
    const mid = miss[Math.round(0.5 * (NM - 1))], stageP = [L.stage.x, L.stage.y + 22.5 * L.stage.s], nyP = [L.ny.x, L.ny.y];
    const landJ = Math.round(0.5 * (NB - 1)), landP = brahma[landJ];
    const arcs = [arc(mid, stageP, L.ctl[0], NA), arc(stageP, nyP, L.ctl[1], NA), arc(nyP, landP, L.ctl[2], NA)];
    // the lights that settle along the Brahmaputra, both ways from where the light lands
    const settle = []; for (let i = 0; i < 12; i++) { const side = i % 2 ? 1 : -1, s = 0.5 + side * (0.05 + 0.42 * Math.floor(i / 2) / 5) + (rnd() - 0.5) * 0.03;
      const j = Math.round(clamp(s, 0.03, 0.97) * (NB - 1)), off = (rnd() - 0.5) * 10; settle.push({ j, off, t0: T.spread[0] + Math.abs(s - 0.5) * 3.2, ph: rnd() * 6.28, sp: 0.5 + rnd() * 0.4, r: 2.6 + rnd() * 0.8 }); }
    G[key] = { miss, brahma, braids, arcs, landJ, mid, stageP, nyP, settle };
  }

  const text = (s, x, y, px, wt, col, a, align = 'center', maxW = 0) => {
    if (a <= 0.003) return; if (maxW) px = fit(s, px, wt, maxW);
    g.globalAlpha = clamp(a); g.font = font(px, wt); g.textAlign = align; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(4,8,16,0.9)'; g.shadowBlur = px * 0.45; g.fillStyle = col; g.fillText(s, x, y);
    g.shadowBlur = 0; g.globalAlpha = 1;
  };
  const glow = (x, y, r, c, a) => { if (a <= 0.003) return; const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(c, a)); gr.addColorStop(0.25, rgba(c, a * 0.45)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const path = (P, i0, i1) => { g.beginPath(); g.moveTo(P[i0][0], P[i0][1]); for (let i = i0 + 1; i <= i1; i++) g.lineTo(P[i][0], P[i][1]); };
  // a river line: glow passes, then a bright core; drawn from index i0 to i1
  const riverLine = (P, i0, i1, a, lw, col = RIVER) => { if (a <= 0.003 || i1 <= i0) return;
    g.globalCompositeOperation = 'lighter';
    for (const [w, al] of [[40, 0.03], [18, 0.07], [7, 0.16]]) { g.strokeStyle = rgba(col, al * a); g.lineWidth = w * lw; path(P, i0, i1); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = rgba(mixc(col, WHITE, 0.35), 0.92 * a); g.lineWidth = 2.5 * lw; path(P, i0, i1); g.stroke(); };
  const light = (x, y, r, a, flare = 0) => { if (a <= 0.003) return; g.globalCompositeOperation = 'lighter';
    glow(x, y, r * (11 + 14 * flare), AMBER, (0.4 + 0.4 * flare) * a);
    g.fillStyle = rgba(mixc(AMBER, WHITE, 0.5), 0.96 * a); g.beginPath(); g.arc(x, y, r * (1 + 0.4 * flare), 0, 6.2832); g.fill();
    g.globalCompositeOperation = 'source-over'; };

  // the empty stage at Drury Lane, drawn in line: an arched proscenium, two curtains, the stage floor, footlights
  function stage(L, D, t) {
    const { x, y, s } = L.stage, k = s5((t - T.stage[0]) / (T.stage[1] - T.stage[0])); if (k <= 0) return;
    const foot = sstep((t - T.foot[0]) / (T.foot[1] - T.foot[0])), hw = 54 * s, top = y - 30 * s, fl = y + 18 * s;
    // the warm pool of the footlights on the empty floor, and a little light inside the arch
    if (foot > 0) { g.globalCompositeOperation = 'lighter';
      g.save(); g.translate(x, fl - 4 * s); g.scale(1, 0.32); glow(0, 0, 70 * s, AMBER, 0.32 * foot); g.restore();
      g.save(); g.translate(x, y - 2 * s); g.scale(1, 0.9); glow(0, 0, 56 * s, AMBER, 0.07 * foot); g.restore();
      g.globalCompositeOperation = 'source-over'; }
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    const draw = (fn, len, delay) => { const kk = clamp((k - delay) / (1 - delay)); if (kk <= 0) return; g.setLineDash([len, len]); g.lineDashOffset = len * (1 - kk); fn(); g.stroke(); };
    g.strokeStyle = rgba(mixc(SILVER, PAPERC, 0.3), 0.85); g.lineWidth = 1.7;
    draw(() => { g.beginPath(); g.moveTo(x - hw, fl); g.lineTo(x - hw, top); g.quadraticCurveTo(x, top - 34 * s, x + hw, top); g.lineTo(x + hw, fl); }, 420 * s, 0);
    g.strokeStyle = rgba(SILVER, 0.6); g.lineWidth = 1.3;
    draw(() => { g.beginPath(); g.moveTo(x - hw + 2, top + 2); g.bezierCurveTo(x - hw + 26 * s, top + 8 * s, x - hw + 14 * s, fl - 20 * s, x - hw + 20 * s, fl); }, 140 * s, 0.25);
    draw(() => { g.beginPath(); g.moveTo(x + hw - 2, top + 2); g.bezierCurveTo(x + hw - 26 * s, top + 8 * s, x + hw - 14 * s, fl - 20 * s, x + hw - 20 * s, fl); }, 140 * s, 0.25);
    g.strokeStyle = rgba(mixc(SILVER, PAPERC, 0.3), 0.85); g.lineWidth = 1.7;
    draw(() => { g.beginPath(); g.moveTo(x - hw - 16 * s, fl); g.lineTo(x + hw + 16 * s, fl); }, 300 * s, 0.4);
    g.strokeStyle = rgba(SILVER, 0.45); g.lineWidth = 1.2;
    draw(() => { g.beginPath(); g.moveTo(x - hw - 8 * s, fl + 9 * s); g.lineTo(x + hw + 8 * s, fl + 9 * s); }, 300 * s, 0.55);
    g.restore(); g.setLineDash([]);
    // footlights: seven small lights along the front of the floor, coming on from the middle out
    for (let i = 0; i < 7; i++) { const o = i - 3, a = sstep((t - T.foot[0] - Math.abs(o) * 0.09) / 0.35); if (a <= 0) continue;
      const fx = x + o * 13 * s, fy = fl + 4.5 * s; g.globalCompositeOperation = 'lighter'; glow(fx, fy, 12 * s, AMBER, 0.35 * a); g.globalCompositeOperation = 'source-over';
      g.fillStyle = rgba(mixc(AMBER, WHITE, 0.45), 0.95 * a); g.beginPath(); g.arc(fx, fy, 1.8 * s, 0, 6.2832); g.fill(); }
  }

  function render(time, w, h) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
    renderer.setViewport(0, 0, w, h);
    if (cv.width !== w || cv.height !== h || !texture) { cv.width = w; cv.height = h; if (texture) texture.dispose();
      texture = new THREE.CanvasTexture(cv); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter; texture.magFilter = THREE.LinearFilter; mat.map = texture; mat.needsUpdate = true; grainPat = null; }
    const t = clamp(time, 0, T.end), port = h > w, key = port ? 'port' : 'land', L = LAY[key], D = G[key];
    const sx = w / L.W, sy = h / L.H;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;

    // ground: ink navy with a soft lift in the middle, faint dots, grain (as r5-festival and ssc3-river's night side)
    const cy = port ? 0.5 : 0.52;
    const bgc = g.createRadialGradient(w * 0.5, h * cy, 0, w * 0.5, h * cy, Math.max(w, h) * 0.75);
    bgc.addColorStop(0, '#162d45'); bgc.addColorStop(0.45, '#10223a'); bgc.addColorStop(1, '#070d16');
    g.fillStyle = bgc; g.fillRect(0, 0, w, h);
    g.setTransform(sx, 0, 0, sy, 0, 0);
    g.fillStyle = rgba(SILVER, 0.07);
    for (let y = 30; y < L.H; y += 60) for (let x = 30; x < L.W; x += 60) { g.beginPath(); g.arc(x, y, 1.1, 0, 6.2832); g.fill(); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (!grainPat) grainPat = g.createPattern(grain, 'repeat');
    g.globalAlpha = 0.035; g.globalCompositeOperation = 'overlay'; g.fillStyle = grainPat; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.setTransform(sx, 0, 0, sy, 0, 0);
    g.lineCap = 'round'; g.lineJoin = 'round';

    // ---- the Mississippi, north to south ----
    const hm = s5((t - T.miss[0]) / (T.miss[1] - T.miss[0])), im = Math.round(hm * (NM - 1));
    const missA = 1 - 0.25 * sstep((t - T.spread[0]) / 2);
    riverLine(D.miss, 0, im, missA, L.rlw);
    if (hm > 0 && hm < 1) { g.globalCompositeOperation = 'lighter'; glow(D.miss[im][0], D.miss[im][1], 30, mixc(RIVER, WHITE, 0.4), 0.5); g.globalCompositeOperation = 'source-over'; }

    // ---- the Brahmaputra, east to west, with its braids; it brightens when the light spreads along it ----
    const hb = s5((t - T.brahma[0]) / (T.brahma[1] - T.brahma[0])), ib = Math.round(hb * (NB - 1));
    const spread = s5((t - T.spread[0]) / (T.spread[1] - T.spread[0]));
    riverLine(D.brahma, 0, ib, 0.78, L.rlw);
    for (const br of D.braids) { if (ib < 2) break; g.strokeStyle = rgba(SILVER, 0.42); g.lineWidth = 1.2; path(br, 0, ib); g.stroke(); }
    if (hb > 0 && hb < 1) { g.globalCompositeOperation = 'lighter'; glow(D.brahma[ib][0], D.brahma[ib][1], 30, mixc(RIVER, WHITE, 0.4), 0.5); g.globalCompositeOperation = 'source-over'; }
    if (spread > 0) { const r = Math.round(spread * (NB - 1) / 2), j0 = Math.max(0, D.landJ - r), j1 = Math.min(NB - 1, D.landJ + r);
      riverLine(D.brahma, j0, j1, 0.75, L.rlw * 1.05, mixc(RIVER, AMBER, 0.28)); }

    // ---- the empty stage, London 1928, and New York, a quiet point ----
    stage(L, D, t);
    { const a = sstep((t - (T.b[0] - 0.6)) / 0.8), arrive = Math.exp(-Math.max(0, t - T.b[1]) * 1.6) * (t > T.b[1] ? 1 : 0);
      if (a > 0.003) { const [x, y] = D.nyP; g.globalCompositeOperation = 'lighter'; glow(x, y, 26 + 30 * arrive, PAPERC, (0.22 + 0.25 * arrive) * a); g.globalCompositeOperation = 'source-over';
        g.strokeStyle = rgba(PAPERC, 0.6 * a); g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, 11, 0, 6.2832); g.stroke();
        if (arrive > 0.01) { const rr = 11 + 30 * (1 - arrive); g.strokeStyle = rgba(PAPERC, 0.5 * arrive); g.beginPath(); g.arc(x, y, rr, 0, 6.2832); g.stroke(); }
        g.fillStyle = rgba(PAPERC, 0.9 * a); g.beginPath(); g.arc(x, y, 3.2, 0, 6.2832); g.fill(); } }

    // ---- the carried light: it gathers on the Mississippi, then travels three arcs, leaving a fine line behind it ----
    const seg = [T.a, T.b, T.c];
    seg.forEach((sg, q) => { const u = s5((t - sg[0]) / (sg[1] - sg[0])); if (u <= 0) return; const A = D.arcs[q], iu = Math.max(1, Math.round(u * (NA - 1)));
      g.globalCompositeOperation = 'lighter';
      for (const [lw, al] of [[14, 0.05], [5, 0.14]]) { g.strokeStyle = rgba(mixc(RIVER, AMBER, 0.35), al); g.lineWidth = lw; path(A, 0, iu); g.stroke(); }
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = rgba(mixc(RIVER, AMBER, 0.3), 0.7); g.lineWidth = 1.4; path(A, 0, iu); g.stroke(); });
    // the head
    let head = null, hf = 0;
    const g0 = sstep((t - T.gather[0]) / (T.gather[1] - T.gather[0]));
    if (t < T.a[0]) { if (g0 > 0) { head = D.mid; hf = 0.5 * g0; } }
    else for (let q = 0; q < 3; q++) { const sg = seg[q], next = q < 2 ? seg[q + 1][0] : T.spread[0];
      if (t >= sg[0] && t < next) { const u = s5((t - sg[0]) / (sg[1] - sg[0])), A = D.arcs[q], x = u * (NA - 1), i0 = Math.min(NA - 2, Math.floor(x)), fr = x - i0;
        head = [lerp(A[i0][0], A[i0 + 1][0], fr), lerp(A[i0][1], A[i0 + 1][1], fr)];
        hf = u < 1 ? 0.6 : 0.6 * Math.exp(-(t - sg[1]) * 0.9) + 0.15; } }
    if (head) light(head[0], head[1], 3.2, port ? 0.95 : 1, hf);
    // on the Brahmaputra: the light becomes small lights that spread both ways and stay
    for (const p of D.settle) { const age = t - p.t0; if (t < T.spread[0]) break; const k = s5((t - T.spread[0]) / (p.t0 - T.spread[0] + 0.6));
      const j = Math.round(lerp(D.landJ, p.j, k)), b = D.brahma[j], n = normals([D.brahma[Math.max(0, j - 1)], b, D.brahma[Math.min(NB - 1, j + 1)]])[1];
      const br = (0.85 + 0.15 * Math.sin(t * p.sp + p.ph)) * sstep((t - T.spread[0]) / 0.4);
      light(b[0] + n[0] * p.off * k, b[1] + n[1] * p.off * k, p.r, br, age < 0 ? 0.12 : 0.12 * Math.exp(-age * 2)); }

    // ---- the words ----
    for (const B of W.beats) { const a = sstep((t - B.at) / 0.7) * (1 - sstep((t - (B.out - 0.5)) / 0.5)); if (a <= 0.003) continue;
      const lines = port ? B.port : B.land; let y = L.top[1];
      lines.forEach(([s, px, wt, c], i) => { if (i && lines[i - 1][3] === 'p' && c === 's') y += 6; text(s, L.top[0], y + 6 * (1 - a), px, wt, c === 'p' ? PAPER : SECOND, a, 'center', L.W - 80); y += px * 1.3; }); }
    const lab = (at, dimAt) => sstep((t - at) / 0.7) * (dimAt ? 1 - 0.3 * sstep((t - dimAt) / 0.8) : 1);
    text(W.miss, ...L.miss.label, 28, 400, SECOND, lab(1.4, 0));
    text(W.brahma, ...L.brahma.label, 28, 400, SECOND, lab(2.2, 0));
    const SL = L.stage.labels, NL = L.ny.labels;
    text(W.y1928, SL[0][0], SL[0][1], 36, 600, PAPER, lab(5.3, 9.6));
    text(W.london, SL[1][0], SL[1][1], 28, 400, SECOND, lab(5.6, 9.6));
    text(W.y1950, NL[0][0], NL[0][1], 36, 600, PAPER, lab(10.3, 14.2));
    text(W.ny, NL[1][0], NL[1][1], 28, 400, SECOND, lab(10.6, 14.2));
    text(W.hindi[0], ...L.brahma.hindi[0], 26, 400, SECOND, lab(16.0, 0));
    text(W.hindi[1], ...L.brahma.hindi[1], 28, 600, PAPER, lab(16.2, 0));

    texture.needsUpdate = true;
    renderer.render(scene, camera);
  }
  function dispose() { if (texture) texture.dispose(); geo.dispose(); mat.dispose(); renderer.dispose(); }
  return { render, dispose };
}

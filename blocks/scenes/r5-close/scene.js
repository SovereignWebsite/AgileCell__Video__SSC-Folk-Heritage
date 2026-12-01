// Two rivers, side by side: the close and end card of film 5, "From the Brahmaputra to the Thames".
// 0 to 6 s, the close: the Brahmaputra (braided, as in ssc3-river) and the Thames through London (as in r5-festival)
// draw themselves side by side, apart (they do not meet: the two rivers are a metaphor, not a map), with small amber
// lights resting on both, under "Our aspiration: from the Brahmaputra to the Thames", "Subject to suitable sponsorship."
// and "Nothing is yet agreed with either festival."
// 6 to 12 s, the end card: the close words leave, the two rivers settle low and smaller, and the credits come up and hold.
// Words only from film5/claims.md (claims 1, 2, 15 and 16) and the credits row of film5/v0.1/scenes.json.
// A lab scene component (see ../../lab/harness.js for the contract). render(t) is a pure function of t; the only
// randomness is a seeded PRNG used once in create. Apache-2.0. By cl-1.productions.ssc (r5-close), for film 5.
const SRC = { url: 'https://sevensistersconservatoire.org/get-involved/preparations/#london', title: 'Road to May 2027: From the Brahmaputra to the Thames', publisher: 'Seven Sisters Conservatoire' };
export const meta = {
  id: 'r5-close',
  title: 'From the Brahmaputra to the Thames: close and end card',
  beat: 'The Brahmaputra and the Thames side by side, lit, under "Our aspiration: from the Brahmaputra to the Thames", "Subject to suitable sponsorship." and "Nothing is yet agreed with either festival." (0 to 6 s); the rivers settle low and the end card comes up and holds (6 to 12 s).',
  seconds: 12,
  sources: [
    { claim: 'Two rivers: the Brahmaputra in Assam and the Thames in London (film 5 claim 1; drawn as a metaphor, apart)', ...SRC },
    { claim: 'Our aspiration: after the May 2027 workshop, to take the music of Assam to London (film 5 claim 2)', ...SRC },
    { claim: 'Subject to suitable sponsorship. Nothing is yet agreed with either festival (film 5 claim 15)', url: 'https://sevensistersconservatoire.org/get-involved/preparations/#vision', title: 'Road to May 2027: Our 2027 vision', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'sevensistersconservatoire.org/get-involved (film 5 claim 16); credits as in film5/v0.1/scenes.json', ...SRC },
  ],
};

// ---- the words, exactly ----
const W = {
  kick: 'Our aspiration:',
  title: 'from the Brahmaputra to the Thames', titlep: ['from the Brahmaputra', 'to the Thames'],
  spons: 'Subject to suitable sponsorship.',
  agreed: 'Nothing is yet agreed with either festival.',
  brahma: 'Brahmaputra', thames: 'Thames',
  head: 'From the Brahmaputra to the Thames',
  addr: 'sevensistersconservatoire.org/get-involved',
  credits: {
    land: [['Source: sevensistersconservatoire.org/get-involved/preparations, and the links it gives.'],
      ['Songs named only: no recordings, no lyrics, no imitation.'], ['No festival logos; no festival has endorsed this film.'],
      ['Voice made by AI'], ['Made by AI agents, approved by people']],
    port: [['Source: sevensistersconservatoire.org/', 'get-involved/preparations,', 'and the links it gives.'],
      ['Songs named only: no recordings,', 'no lyrics, no imitation.'], ['No festival logos; no festival', 'has endorsed this film.'],
      ['Voice made by AI'], ['Made by AI agents, approved by people']],
  },
};

const T = { brahma: [0.1, 2.2], thames: [0.5, 2.6], kick: 0.4, title: 0.7, spons: 1.6, agreed: 2.2, out: 6.0, settle: [6.1, 7.6], cred: 6.7, end: 12 };

// ssc3-river's Brahmaputra (east to west) and r5-festival's Thames through London (west to east), schematic [lat, lon]
const BRAHMA = [[27.80, 95.66], [27.62, 95.25], [27.47, 94.90], [27.22, 94.52], [27.03, 94.26], [26.86, 93.96], [26.74, 93.55],
  [26.63, 93.05], [26.60, 92.78], [26.42, 92.25], [26.19, 91.75], [26.20, 91.20], [26.15, 90.66], [26.06, 90.30], [26.00, 89.96]];
const THAMES = [[51.428, -0.322], [51.447, -0.318], [51.462, -0.305], [51.478, -0.290], [51.472, -0.268],
  [51.487, -0.252], [51.488, -0.229], [51.469, -0.214], [51.466, -0.190], [51.480, -0.172], [51.485, -0.150], [51.486, -0.128],
  [51.500, -0.121], [51.508, -0.110], [51.507, -0.090], [51.505, -0.072], [51.503, -0.056], [51.507, -0.045], [51.495, -0.037],
  [51.482, -0.026], [51.483, -0.004], [51.498, 0.003], [51.507, 0.012], [51.496, 0.024], [51.490, 0.040], [51.496, 0.066],
  [51.507, 0.100], [51.505, 0.135], [51.490, 0.170], [51.472, 0.205], [51.462, 0.250]];

// ---- layouts in pixels: each river's box [x0, x1, centre y, vertical scale] in the close and on the end card ----
const LAY = {
  land: { W: 1280, H: 720, maxW: 1160,
    close: { b: [600, 110, 404, 0.72], th: [690, 1180, 400, 0.85], lab: 34 },
    end: { b: [560, 230, 478, 0.7], th: [720, 1050, 478, 0.6] },
    kick: [640, 104, 30], title: [[640, 158, 50]], spons: [640, 222, 30], agreed: [640, 262, 28],
    head: [640, 86, 26], addr: [640, 134, 34], cred: { y: 186, px: 26, line: 36, gap: 0 }, endSpons: [640, 400, 28] },
  port: { W: 720, H: 1280, maxW: 650,
    close: { b: [670, 50, 578, 0.78], th: [50, 670, 790, 0.95], lab: 34 },
    end: { b: [600, 120, 800, 0.5], th: [120, 600, 900, 0.55] },
    kick: [360, 196, 32], title: [[360, 254, 52], [360, 316, 52]], spons: [360, 396, 30], agreed: [360, 440, 28],
    head: [360, 150, 26], addr: [360, 204, 32], cred: { y: 268, px: 28, line: 38, gap: 12 }, endSpons: [360, 676, 30] },
};

const FONT = '"SSC Inter", Inter, system-ui, sans-serif';
const PAPER = '#f3ead8', SECOND = '#c4cad8';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const AMBER = hex('#ffc857'), RIVER = hex('#d6dde8'), SILVER = hex(SECOND), WHITE = [255, 255, 255];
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
// a river's [lat, lon] course fitted into a box: x0 is the first point's x, x1 the last's; vertical scale relative to x
const fitBox = (C, [x0, x1, yc, vs], latScale, n) => { const lon0 = C[0][1], lon1 = C[C.length - 1][1], k = (x1 - x0) / (lon1 - lon0);
  const lats = C.map((p) => p[0]), latc = (Math.max(...lats) + Math.min(...lats)) / 2;
  return course(C.map(([la, lo]) => [x0 + (lo - lon0) * k, yc - (la - latc) * Math.abs(k) * latScale * vs]), n); };

export async function create({ canvas, THREE }) {
  try { await Promise.all([400, 600].map(async (wt) => { const f = new FontFace('SSC Inter', `url(${new URL(`../newsreel-desk/fonts/inter-latin-${wt}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(wt) }); await f.load(); document.fonts.add(f); })); } catch (e) { /* system sans */ }
  const rnd = prng(20270930);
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

  const NB = 240, NT = 300, G = {};
  // lights resting on each river, seeded once (fraction along, offset across, size, phase)
  const mk = (n) => Array.from({ length: n }, (_, i) => ({ s: 0.06 + 0.88 * (i + 0.2 + rnd() * 0.6) / n, off: (i % 2 ? 1 : -1) * (5 + rnd() * 5), r: 2.5 + rnd() * 0.9, ph: rnd() * 6.28, sp: 0.4 + rnd() * 0.4 }));
  const lightsB = mk(11), lightsT = mk(11);
  for (const key of ['land', 'port']) { const L = LAY[key];
    G[key] = { b0: fitBox(BRAHMA, L.close.b, 0.9, NB), b1: fitBox(BRAHMA, L.end.b, 0.9, NB), t0: fitBox(THAMES, L.close.th, 1.0, NT), t1: fitBox(THAMES, L.end.th, 1.0, NT) }; }

  const text = (s, x, y, px, wt, col, a, maxW = 0) => {
    if (a <= 0.003) return; if (maxW) px = fit(s, px, wt, maxW);
    g.globalAlpha = clamp(a); g.font = font(px, wt); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(4,8,16,0.9)'; g.shadowBlur = px * 0.45; g.fillStyle = col; g.fillText(s, x, y);
    g.shadowBlur = 0; g.globalAlpha = 1;
  };
  const glow = (x, y, r, c, a) => { if (a <= 0.003) return; const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(c, a)); gr.addColorStop(0.25, rgba(c, a * 0.45)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const path = (P, i0, i1) => { g.beginPath(); g.moveTo(P[i0][0], P[i0][1]); for (let i = i0 + 1; i <= i1; i++) g.lineTo(P[i][0], P[i][1]); };
  const riverLine = (P, i1, a, lw) => { if (a <= 0.003 || i1 < 1) return;
    g.globalCompositeOperation = 'lighter';
    for (const [w, al] of [[40, 0.03], [18, 0.07], [7, 0.16]]) { g.strokeStyle = rgba(RIVER, al * a); g.lineWidth = w * lw; path(P, 0, i1); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = rgba(mixc(RIVER, WHITE, 0.35), 0.92 * a); g.lineWidth = 2.5 * lw; path(P, 0, i1); g.stroke(); };

  function render(time, w, h) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
    renderer.setViewport(0, 0, w, h);
    if (cv.width !== w || cv.height !== h || !texture) { cv.width = w; cv.height = h; if (texture) texture.dispose();
      texture = new THREE.CanvasTexture(cv); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter; texture.magFilter = THREE.LinearFilter; mat.map = texture; mat.needsUpdate = true; grainPat = null; }
    const t = clamp(time, 0, T.end), port = h > w, key = port ? 'port' : 'land', L = LAY[key], D = G[key];
    const sx = w / L.W, sy = h / L.H, out = sstep((t - T.out) / 0.7), k = s5((t - T.settle[0]) / (T.settle[1] - T.settle[0]));
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;

    const ry = lerp((L.close.b[2] + L.close.th[2]) / 2, (L.end.b[2] + L.end.th[2]) / 2, k) / L.H;
    const bgc = g.createRadialGradient(w * 0.5, h * ry, 0, w * 0.5, h * ry, Math.max(w, h) * 0.75);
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

    // ---- the two rivers, apart, each with its lights ----
    const rivers = [{ A: D.b0, B: D.b1, n: NB, hs: s5((t - T.brahma[0]) / (T.brahma[1] - T.brahma[0])), lights: lightsB, name: W.brahma, braid: true },
      { A: D.t0, B: D.t1, n: NT, hs: s5((t - T.thames[0]) / (T.thames[1] - T.thames[0])), lights: lightsT, name: W.thames, braid: false }];
    const lw = lerp(1, 0.8, k), dim = 1 - 0.3 * k;
    for (const R of rivers) {
      const P = R.A.map((p, i) => [lerp(p[0], R.B[i][0], k), lerp(p[1], R.B[i][1], k)]), nr = normals(P), ih = Math.round(R.hs * (R.n - 1));
      riverLine(P, ih, dim, lw);
      if (R.braid && ih > 2) { for (const [a, f, ph] of [[5, 3.3, 0.6], [4, 4.7, 2.9]]) {
        const Q = P.map((p, i) => { const s = i / (R.n - 1), o = a * lw * Math.sin(s * f * 6.283 + ph) * (0.5 + 0.5 * Math.sin(s * 2.3 + ph * 1.7)) * sstep(s / 0.06) * sstep((1 - s) / 0.06); return [p[0] + nr[i][0] * o, p[1] + nr[i][1] * o]; });
        g.strokeStyle = rgba(SILVER, 0.4 * dim); g.lineWidth = 1.2; path(Q, 0, ih); g.stroke(); } }
      if (R.hs > 0 && R.hs < 1) { g.globalCompositeOperation = 'lighter'; glow(P[ih][0], P[ih][1], 30, mixc(RIVER, WHITE, 0.4), 0.5); g.globalCompositeOperation = 'source-over'; }
      g.globalCompositeOperation = 'lighter';
      for (const l of R.lights) { const j = Math.round(l.s * (R.n - 1)), a = sstep((R.hs - l.s) / 0.08) * (0.85 + 0.15 * Math.sin(t * l.sp + l.ph)) * dim; if (a <= 0.003) continue;
        const x = P[j][0] + nr[j][0] * l.off * lw, y = P[j][1] + nr[j][1] * l.off * lw, r = l.r * lerp(1, 0.85, k);
        glow(x, y, r * 11, AMBER, 0.4 * a); g.fillStyle = rgba(mixc(AMBER, WHITE, 0.5), 0.95 * a); g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }
      g.globalCompositeOperation = 'source-over';
      // the river's name, under its middle, in the close
      const la = sstep((t - 1.6) / 0.7) * (1 - out);
      if (la > 0.003) { const lowest = Math.max(...R.A.map((p) => p[1])), lowAll = Math.max(...D.b0.map((p) => p[1]), ...D.t0.map((p) => p[1]));
        const xs = R.A.map((p) => p[0]); text(R.name, (Math.min(...xs) + Math.max(...xs)) / 2, (port ? lowest : lowAll) + L.close.lab, 28, 400, SECOND, la); }
    }

    // ---- the close ----
    const wa = (at) => sstep((t - at) / 0.7) * (1 - out);
    text(W.kick, L.kick[0], L.kick[1], L.kick[2], 600, SECOND, wa(T.kick));
    const titles = L.title.length > 1 ? W.titlep : [W.title];
    L.title.forEach((p, i) => text(titles[i], p[0], p[1], p[2], 600, PAPER, wa(T.title + i * 0.15), L.maxW));
    text(W.spons, L.spons[0], L.spons[1], L.spons[2], 400, PAPER, wa(T.spons), L.maxW);
    text(W.agreed, L.agreed[0], L.agreed[1], L.agreed[2], 400, SECOND, wa(T.agreed), L.maxW);

    // ---- the end card ----
    const cA = (d) => sstep((t - T.cred - d) / 0.7);
    text(W.head, L.head[0], L.head[1], L.head[2], 400, SECOND, cA(0), L.maxW);
    text(W.addr, L.addr[0], L.addr[1], L.addr[2], 600, PAPER, cA(0.2), L.maxW);
    { let y = L.cred.y; W.credits[key].forEach((lines, q) => { lines.forEach((s) => { text(s, L.W / 2, y, L.cred.px, 400, SECOND, cA(0.45 + q * 0.12), L.maxW); y += L.cred.line; }); y += L.cred.gap; }); }
    text(W.spons, L.endSpons[0], L.endSpons[1], L.endSpons[2], 400, PAPER, cA(1.2) * 0.95, L.maxW);

    texture.needsUpdate = true;
    renderer.render(scene, camera);
  }
  function dispose() { if (texture) texture.dispose(); geo.dispose(); mat.dispose(); renderer.dispose(); }
  return { render, dispose };
}

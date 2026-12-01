// A month of lights along the Thames: a scene block for film 5, "From the Brahmaputra to the Thames" (beat "What Totally
// Thames is"). A drawn Thames through London, in the same light as ssc3-river's: a silver line on an ink ground.
// 0 to 2.6 s: the river draws itself from west to east and "Totally Thames" comes up with its one-line description.
// 2.6 to 8.6 s: the month. Thirty small amber lights come on one a day, bank by bank, from west to east, while a row of
// thirty marks under "1 to 30 September 2026" fills with them.
// 8.6 to 11 s: twenty silver borough dots come up on both banks, and "20 London boroughs".
// 11 to 14 s: the whole month holds, lit, with "Music, art, river events and talks, much of it free and outdoors".
// Words only from film5/claims.md (claims 3 and 4). The festival is named in words only: no logo, colour or mark of it.
// The borough dots are counted, not placed: they stand for the claim's number, not for particular boroughs.
// A lab scene component (see ../../lab/harness.js for the contract). render(t) is a pure function of t; the only
// randomness is a seeded PRNG used once in create. Apache-2.0. By cl-1.productions.ssc (r5-festival), for film 5.
const SRC = { url: 'https://sevensistersconservatoire.org/get-involved/preparations/#london', title: 'Road to May 2027: From the Brahmaputra to the Thames', publisher: 'Seven Sisters Conservatoire' };
export const meta = {
  id: 'r5-festival',
  title: 'Totally Thames: a month of lights',
  beat: 'A drawn Thames through London and "Totally Thames" (0 to 2.6 s); thirty lights come on one a day, bank by bank, for 1 to 30 September 2026 (2.6 to 8.6 s); twenty borough dots and "20 London boroughs" (8.6 to 11 s); the lit month holds with "much of it free and outdoors" (11 to 14 s).',
  seconds: 14,
  sources: [
    { claim: 'Totally Thames is London\'s month-long festival of the River Thames, run by the Thames Festival Trust (film 5 claim 3; the page\'s sources: Londonist, Thames Festival Trust)', ...SRC },
    { claim: 'In 2026 it ran from 1 to 30 September across 20 London boroughs, with music, art, river events and talks, much of it free and outdoors (film 5 claim 4)', ...SRC },
    { claim: 'The course of the Thames through London, drawn schematically (the borough dots stand for the number 20 only)', url: 'https://en.wikipedia.org/wiki/River_Thames', title: 'River Thames', publisher: 'Wikipedia' },
  ],
};

// ---- the words, exactly (film5/claims.md, claims 3 and 4) ----
const W = {
  title: 'Totally Thames',
  sub: "London's month-long festival of the River Thames",
  subp: ["London's month-long festival", 'of the River Thames'],
  month: '1 to 30 September 2026',
  boro: '20 London boroughs',
  what: 'Music, art, river events and talks, much of it free and outdoors',
  whatp: ['Music, art, river events and talks,', 'much of it free and outdoors'],
  river: 'Thames',
};

// ---- when things happen (seconds) ----
const T = { draw: [0.2, 2.6], title: 0.5, sub: 1.1, month: 2.3, day0: 2.6, dayStep: 0.2, boro: [8.6, 10.6], boroWord: 9.6, what: 11.0, end: 14 };

// The Thames through London, west to east, schematic [lat, lon]: Teddington, Richmond, Kew, Chiswick, Hammersmith,
// Putney, Battersea, Westminster, the City, Rotherhithe, round the Isle of Dogs and the Greenwich peninsula, Woolwich, Erith.
const THAMES = [[51.428, -0.322], [51.447, -0.318], [51.462, -0.305], [51.478, -0.290], [51.472, -0.268],
  [51.487, -0.252], [51.488, -0.229], [51.469, -0.214], [51.466, -0.190], [51.480, -0.172], [51.485, -0.150], [51.486, -0.128],
  [51.500, -0.121], [51.508, -0.110], [51.507, -0.090], [51.505, -0.072], [51.503, -0.056], [51.507, -0.045], [51.495, -0.037],
  [51.482, -0.026], [51.483, -0.004], [51.498, 0.003], [51.507, 0.012], [51.496, 0.024], [51.490, 0.040], [51.496, 0.066],
  [51.507, 0.100], [51.505, 0.135], [51.490, 0.170], [51.472, 0.205], [51.462, 0.250]];

// ---- layouts in pixels; words stay out of the top 8% and the bottom 26% ----
const LAY = {
  land: { W: 1280, H: 720, x0: 80, x1: 1200, yc: 372, sq: 0.8, lw: 1, band: [262, 478],
    title: [640, 84, 50], sub: [[640, 128, 26]], month: [430, 184, 30], ruler: [430, 214, 380], boro: [890, 184, 30],
    what: [[640, 506, 26]], label: null, bankD: [44, 92], light: 1 },
  port: { W: 720, H: 1280, x0: 30, x1: 690, yc: 600, sq: 1.25, lw: 0.9, band: [462, 744],
    title: [360, 196, 62], sub: [[360, 256, 30], [360, 294, 30]], month: [360, 378, 34], ruler: [360, 416, 470], boro: [360, 812, 34],
    what: [[360, 878, 28], [360, 914, 28]], label: null, bankD: [40, 96], light: 0.85 },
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
// Catmull-Rom through points, then resampled to n points evenly by length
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
const normals = (P) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [dy / d, -dx / d]; }); // to the left of travel (north, going east)

export async function create({ canvas, THREE }) {
  try { await Promise.all([400, 600].map(async (wt) => { const f = new FontFace('SSC Inter', `url(${new URL(`../newsreel-desk/fonts/inter-latin-${wt}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(wt) }); await f.load(); document.fonts.add(f); })); } catch (e) { /* system sans */ }
  const rnd = prng(20260901);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(1); renderer.setClearColor(0x0b1420, 1);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
  const geo = new THREE.PlaneGeometry(2, 2), mat = new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false });
  const quad = new THREE.Mesh(geo, mat); quad.frustumCulled = false; scene.add(quad);
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  let texture = null, grainPat = null;
  const meas = document.createElement('canvas').getContext('2d');
  const font = (px, wt) => `${wt} ${px}px ${FONT}`;
  const width = (s, px, wt) => { meas.font = font(px, wt); return meas.measureText(s).width; };
  const grain = document.createElement('canvas'); grain.width = grain.height = 256;
  { const gg = grain.getContext('2d'), im = gg.createImageData(256, 256); for (let i = 0; i < im.data.length; i += 4) { const v = rnd() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } gg.putImageData(im, 0, 0); }

  // ---- per layout: the river in pixels, the thirty day lights, the twenty borough dots ----
  const N = 420, G = {};
  for (const key of ['land', 'port']) {
    const L = LAY[key], c = Math.cos(51.47 * Math.PI / 180);
    const lon0 = THAMES[0][1], lon1 = THAMES[THAMES.length - 1][1], k = (L.x1 - L.x0) / ((lon1 - lon0) * c);
    const lats = THAMES.map((p) => p[0]), latc = (Math.max(...lats) + Math.min(...lats)) / 2;
    const P = course(THAMES.map(([la, lo]) => [L.x0 + (lo - lon0) * c * k, L.yc - (la - latc) * k * L.sq]), N), nr = normals(P);
    const days = [];
    for (let i = 0; i < 30; i++) { const s = 0.035 + 0.93 * i / 29, j = Math.round(s * (N - 1)), side = i % 2 ? -1 : 1, off = side * (8 + rnd() * 4) * L.light;
      days.push({ x: P[j][0] + nr[j][0] * off, y: P[j][1] + nr[j][1] * off, t0: T.day0 + i * T.dayStep, ph: rnd() * 6.28, sp: 0.5 + rnd() * 0.5, r: (3.0 + rnd() * 0.9) * L.light }); }
    // borough dots: ten on each bank, spread west to east, kept clear of the river and of each other
    const boro = [];
    for (let i = 0; i < 20; i++) {
      const side = i % 2 ? -1 : 1; let best = null;
      for (let tries = 0; tries < 200 && !best; tries++) {
        const s = 0.04 + 0.92 * (i + rnd() * 0.9) / 20, j = Math.round(s * (N - 1)), d = lerp(L.bankD[0], L.bankD[1], rnd());
        const x = P[j][0] + nr[j][0] * d * side, y = P[j][1] + nr[j][1] * d * side;
        const inBand = y > L.band[0] && y < L.band[1], clearR = P.every((q) => Math.hypot(q[0] - x, q[1] - y) > L.bankD[0] * 0.85) && x > L.x0 + 30 && x < L.x1 - 20, clearB = boro.every((b) => Math.hypot(b.x - x, b.y - y) > 46);
        if (inBand && clearR && clearB) best = { x, y };
      }
      if (!best) { const j = Math.round((0.04 + 0.92 * i / 20) * (N - 1)); best = { x: P[j][0], y: clamp(P[j][1] - L.bankD[1] * side, L.band[0], L.band[1]) }; console.warn('r5-festival: borough dot ' + i + ' placed by fallback'); }
      boro.push(best);
    }
    boro.sort((a, b) => a.x - b.x); boro.forEach((b, i) => { b.t0 = T.boro[0] + (T.boro[1] - T.boro[0] - 0.5) * i / 19; b.ph = rnd() * 6.28; });
    G[key] = { P, nr, days, boro };
  }

  const text = (s, x, y, px, wt, col, a, align = 'center') => {
    if (a <= 0.003) return;
    g.globalAlpha = clamp(a); g.font = font(px, wt); g.textAlign = align; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(4,8,16,0.9)'; g.shadowBlur = px * 0.45; g.fillStyle = col; g.fillText(s, x, y);
    g.shadowBlur = 0; g.globalAlpha = 1;
  };
  const glow = (x, y, r, c, a) => { if (a <= 0.003) return; const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(c, a)); gr.addColorStop(0.25, rgba(c, a * 0.45)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const path = (P, i0, i1) => { g.beginPath(); g.moveTo(P[i0][0], P[i0][1]); for (let i = i0 + 1; i <= i1; i++) g.lineTo(P[i][0], P[i][1]); };

  function render(time, w, h) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
    renderer.setViewport(0, 0, w, h);
    if (cv.width !== w || cv.height !== h || !texture) { cv.width = w; cv.height = h; if (texture) texture.dispose();
      texture = new THREE.CanvasTexture(cv); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter; texture.magFilter = THREE.LinearFilter; mat.map = texture; mat.needsUpdate = true; grainPat = null; }
    const t = clamp(time, 0, T.end), port = h > w, key = port ? 'port' : 'land', L = LAY[key], D = G[key];
    const sx = w / L.W, sy = h / L.H;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;

    // ground: ink navy, lifted a little round the river, as the globe's night side in ssc3-river; faint dots; grain
    const bgc = g.createRadialGradient(w * 0.5, h * (L.yc / L.H), 0, w * 0.5, h * (L.yc / L.H), Math.max(w, h) * 0.75);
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

    // ---- the river: drawn west to east, with a bright head while it draws ----
    const P = D.P, hs = s5((t - T.draw[0]) / (T.draw[1] - T.draw[0])), iH = Math.max(1, Math.round(hs * (N - 1)));
    const lit = sstep((t - T.day0) / 6.0); // the river warms a little as the month fills
    if (hs > 0) {
      g.globalCompositeOperation = 'lighter';
      for (const [lw, al] of [[44, 0.03], [20, 0.07], [8, 0.17]]) { g.strokeStyle = rgba(RIVER, al * (1 + 0.25 * lit)); g.lineWidth = lw * L.lw; path(P, 0, iH); g.stroke(); }
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = rgba(mixc(RIVER, WHITE, 0.35), 0.93); g.lineWidth = 2.6 * L.lw; path(P, 0, iH); g.stroke();
      // a slow sheen that travels downstream, once the river is drawn
      const sh = sstep((t - T.draw[1]) / 1.0);
      if (sh > 0) { g.globalCompositeOperation = 'lighter';
        for (let q = 0; q < 2; q++) { const u = ((t - T.draw[1]) * 0.055 + q * 0.5) % 1, i0 = Math.round(u * (N - 1)), i1 = Math.min(N - 1, i0 + 26);
          if (i1 > i0 + 2) { g.strokeStyle = rgba(WHITE, 0.16 * sh); g.lineWidth = 6 * L.lw; path(P, i0, i1); g.stroke(); } }
        g.globalCompositeOperation = 'source-over'; }
      if (hs < 1) { g.globalCompositeOperation = 'lighter'; glow(P[iH][0], P[iH][1], 34, mixc(RIVER, WHITE, 0.4), 0.55 * (1 - hs * 0.3)); g.globalCompositeOperation = 'source-over'; }
    }

    // ---- the twenty borough dots: silver rings on both banks ----
    for (const b of D.boro) { const a = sstep((t - b.t0) / 0.5); if (a <= 0.003) continue;
      const pop = 1 + 0.6 * Math.exp(-Math.max(0, t - b.t0) * 5) * a;
      g.globalCompositeOperation = 'lighter'; glow(b.x, b.y, 16 * pop, SILVER, 0.16 * a); g.globalCompositeOperation = 'source-over';
      g.strokeStyle = rgba(SILVER, 0.85 * a); g.lineWidth = 1.6; g.beginPath(); g.arc(b.x, b.y, 6.5 * pop * L.light + 0.5, 0, 6.2832); g.stroke();
      g.fillStyle = rgba(SILVER, 0.5 * a); g.beginPath(); g.arc(b.x, b.y, 1.8, 0, 6.2832); g.fill(); }

    // ---- the thirty day lights: each comes on with a small flare, then breathes ----
    g.globalCompositeOperation = 'lighter';
    for (const d of D.days) { const age = t - d.t0; if (age <= 0) continue;
      const on = sstep(age / 0.25), flare = Math.exp(-age * 3.2), br = (0.85 + 0.15 * Math.sin(t * d.sp * 1.4 + d.ph)) * on;
      glow(d.x, d.y, d.r * (10 + 16 * flare), AMBER, (0.4 + 0.45 * flare) * br);
      if (age < 1.4) { const k = age / 1.4; g.strokeStyle = rgba(AMBER, 0.45 * (1 - k) * (1 - k)); g.lineWidth = 1.4; g.beginPath(); g.ellipse(d.x, d.y, 4 + 24 * k * L.light, (4 + 24 * k * L.light) * 0.45, 0, 0, 6.2832); g.stroke(); }
      g.save(); g.translate(d.x, d.y + 11 * L.light); g.scale(0.32, 1); glow(0, 0, 22 * L.light, AMBER, 0.13 * br); g.restore();
      g.fillStyle = rgba(mixc(AMBER, WHITE, 0.5), 0.96 * br); g.beginPath(); g.arc(d.x, d.y, d.r * (1 + 0.5 * flare), 0, 6.2832); g.fill(); }
    g.globalCompositeOperation = 'source-over';

    // ---- the words ----
    const wa = (at) => sstep((t - at) / 0.7);
    text(W.title, L.title[0], L.title[1] + 8 * (1 - wa(T.title)), L.title[2], 600, PAPER, wa(T.title));
    const subs = L.sub.length > 1 ? W.subp : [W.sub];
    L.sub.forEach((s, i) => text(subs[i], s[0], s[1], s[2], 400, SECOND, wa(T.sub + i * 0.1)));

    // the month: an amber legend light, the dates, and thirty marks that fill as the days come on
    { const a = wa(T.month), [mx, my, mp] = L.month, tw = width(W.month, mp, 600), lx = mx - tw / 2 - 22;
      g.globalCompositeOperation = 'lighter'; glow(lx, my, 22, AMBER, 0.4 * a); g.globalCompositeOperation = 'source-over';
      g.fillStyle = rgba(mixc(AMBER, WHITE, 0.5), a); g.beginPath(); g.arc(lx, my, 3.4, 0, 6.2832); g.fill();
      text(W.month, mx + 8, my, mp, 600, PAPER, a);
      const [rx, ry, rw] = L.ruler, step = rw / 29;
      for (let i = 0; i < 30; i++) { const x = rx - rw / 2 + i * step, on = sstep((t - (T.day0 + i * T.dayStep)) / 0.25), hgt = 10 + 4 * on;
        g.fillStyle = on > 0.01 ? rgba(mixc(SILVER, AMBER, on), a * (0.35 + 0.65 * on)) : rgba(SILVER, a * 0.3);
        g.fillRect(x - 1.5, ry - hgt / 2, 3, hgt); } }

    // the boroughs: a silver legend ring and the count
    { const a = wa(T.boroWord), [bx, by, bp] = L.boro, tw = width(W.boro, bp, 600), lx = bx - tw / 2 - 22;
      g.strokeStyle = rgba(SILVER, 0.9 * a); g.lineWidth = 1.6; g.beginPath(); g.arc(lx, by, 7, 0, 6.2832); g.stroke();
      text(W.boro, bx + 8, by, bp, 600, PAPER, a); }

    const whats = L.what.length > 1 ? W.whatp : [W.what];
    L.what.forEach((s, i) => text(whats[i], s[0], s[1], s[2], 400, SECOND, wa(T.what + i * 0.15)));

    texture.needsUpdate = true;
    renderer.render(scene, camera);
  }
  function dispose() { if (texture) texture.dispose(); geo.dispose(); mat.dispose(); renderer.dispose(); }
  return { render, dispose };
}

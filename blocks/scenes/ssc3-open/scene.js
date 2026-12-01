// The cover and the credits of film 3, "Brahmaputra: River of Songs", in one scene.
// 0 to 6 s, the cover: frame 0 is already the poster. The title and "The Seven Sisters Conservatoire's vision for 2027"
// sit over a luminous river line; four coloured threads, one for each lead tradition (Bodo, Mising, Koch-Rajbongshi,
// Bihu, the same four colours as ssc3-suite), weave over and under it, and a few warm lights rest on the water. The
// threads drift along the river and the lights breathe, slowing to a still by 6 s.
// 6 to 12 s, the credits: the title lifts away, the river settles into one calm line low in the frame with the four
// threads laid along it, and the credits come up above it, then hold.
// Words only from film3/claims.md, film3/treatment.md's credits row and the cell's rules. No music, no notation, no
// melody drawn: the threads twist at an even rate. People only as lights.
// A lab scene component (see ../../lab/harness.js for the contract). render(t) is a pure function of t; the only
// randomness is a seeded PRNG used once in create. Apache-2.0. By cl-1.productions.ssc (ssc3-open), for film 3.
const SRC = { url: 'https://sevensistersconservatoire.org/get-involved/preparations/#vision', title: 'Preparations: the 2027 vision', publisher: 'Seven Sisters Conservatoire' };
export const meta = {
  id: 'ssc3-open',
  title: 'Brahmaputra: River of Songs, cover and credits',
  beat: 'The poster from frame 0: the title over a luminous river with four coloured threads, one per tradition, and a few warm lights, slowing to a still (0 to 6 s); then the river settles low and the credits come up and hold (6 to 12 s).',
  seconds: 12,
  sources: [
    { claim: 'Title: "Brahmaputra: River of Songs", the conservatoire\'s 2027 vision (film 3 claims, 1)', ...SRC },
    { claim: 'Four lead traditions: Bodo, Mising, Koch-Rajbongshi, Bihu (film 3 claims, 6)', ...SRC },
    { claim: 'Subject to suitable sponsorship (film 3 claims, 12)', ...SRC },
    { claim: 'sevensistersconservatoire.org (film 3 claims, 13)', ...SRC },
    { claim: 'Credits: Sources; Voice made by AI; Made by AI agents, approved by people (film3/treatment.md, credits row)', url: 'https://sevensistersconservatoire.org/', title: 'Seven Sisters Conservatoire', publisher: 'Seven Sisters Conservatoire' },
  ],
};

// ---- the words, exactly, in one place ----
const W = {
  title: ['Brahmaputra:', 'River of Songs'],
  sub: "The Seven Sisters Conservatoire's vision for 2027",
  subp: ["The Seven Sisters Conservatoire's", 'vision for 2027'],
  head: 'Brahmaputra: River of Songs',
  src: ['Sources: ', "the Seven Sisters Conservatoire's 2027 vision"],
  srcp: [['Sources: ', 'the Seven Sisters'], ['', "Conservatoire's 2027 vision"]],
  addr: 'sevensistersconservatoire.org',
  tradHead: 'Four lead traditions',
  trad: ['Bodo', 'Mising', 'Koch-Rajbongshi', 'Bihu'],
  voice: 'Voice made by AI',
  made: 'Made by AI agents, approved by people',
  spons: 'Subject to suitable sponsorship.',
};

// ---- when things happen; film spans: thumb [0, 0.1], cover [0, 6], credits [6, 12] ----
const T = { still: 6, out: 6.0, settle: [6.1, 7.6], cred: 6.6, end: 12 };

const FONT = '"SSC Inter", Inter, system-ui, sans-serif';
const PAPER = '#f3ead8', SECOND = '#c4cad8';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const AMBER = hex('#ffc857'), NAVY = hex('#0b1420'), PAPERC = hex(PAPER), RIVER = hex('#d6dde8');
// one muted colour per tradition, as in ssc3-suite (none amber: amber is kept for the warm lights)
const TC = ['#7fc4b8', '#9db7e8', '#e0a593', '#b9d9a8'].map(hex);
const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---- layouts in pixels (landscape 1280x720, portrait 720x1280); words stay out of the top 8% and the bottom 26% ----
// river: control points of the cover's course (west on the left); flat: the calm line of the credits [x0, x1, y]
const LAY = {
  land: { W: 1280, H: 720,
    t1: [640, 150, 96], t2: [640, 240, 62], sub: [[640, 306, 28]], tmax: 1120,
    river: [[-60, 452], [160, 470], [380, 418], [620, 446], [860, 486], [1080, 432], [1340, 410]], A: 17, K: 3.6,
    flat: [140, 1140, 506], fA: 0,
    head: [640, 96, 26], src: [[640, 160]], srcPx: 30, addr: [640, 206, 34],
    trad: { head: [640, 276, 26], rows: [[[0, 1, 2, 3], 318]], px: 30 },
    voice: [640, 380, 26], made: [640, 418, 26], spons: [640, 462, 28], coverSpons: [640, 352, 24] },
  port: { W: 720, H: 1280,
    t1: [360, 262, 104], t2: [360, 358, 66], sub: [[360, 432, 30], [360, 474, 30]], tmax: 640,
    river: [[-60, 590], [220, 612], [490, 590], [640, 656], [570, 738], [330, 770], [160, 826], [210, 888], [430, 912], [790, 898]], A: 15, K: 5.2,
    flat: [70, 650, 790], fA: 0,
    head: [360, 150, 26], src: [[360, 226], [360, 266]], srcPx: 30, addr: [360, 320, 34],
    trad: { head: [360, 404, 26], rows: [[[0, 1], 448], [[2, 3], 490]], px: 30 },
    voice: [360, 578, 28], made: [360, 620, 28], spons: [360, 690, 30], coverSpons: [360, 526, 26] },
};

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const s5 = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
function prng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Catmull-Rom through the control points, sampled into n points
function course(P, n) {
  const out = [], segs = P.length - 1;
  for (let i = 0; i < n; i++) { const g = (i / (n - 1)) * segs, k = Math.min(segs - 1, Math.floor(g)), u = g - k;
    const p0 = P[Math.max(0, k - 1)], p1 = P[k], p2 = P[k + 1], p3 = P[Math.min(P.length - 1, k + 2)];
    const c = (a, b, c2, d) => 0.5 * ((2 * b) + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u * u + (-a + 3 * b - 3 * c2 + d) * u * u * u);
    out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]); }
  return out;
}
// the cover's motion clock: full speed at 0, slowing evenly to a still at 6 s (its derivative is 1 - t/6)
const clock = (t) => { const x = clamp(t, 0, T.still); return x - x * x / (2 * T.still); };

export async function create({ canvas, THREE }) {
  try { await Promise.all([400, 600].map(async (wt) => { const f = new FontFace('SSC Inter', `url(${new URL(`../newsreel-desk/fonts/inter-latin-${wt}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(wt) }); await f.load(); document.fonts.add(f); })); } catch (e) { /* system sans */ }
  const rnd = prng(31052027);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(1); renderer.setClearColor(0x0b1420, 1);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
  const geo = new THREE.PlaneGeometry(2, 2), mat = new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false });
  const quad = new THREE.Mesh(geo, mat); quad.frustumCulled = false; scene.add(quad);
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  let texture = null;
  const meas = document.createElement('canvas').getContext('2d');
  const font = (px, wt) => `${wt} ${px}px ${FONT}`;
  const fit = (s, px, wt, maxW) => { meas.font = font(px, wt); const w = meas.measureText(s).width; return w > maxW ? Math.floor(px * maxW / w) : px; };
  const width = (s, px, wt) => { meas.font = font(px, wt); return meas.measureText(s).width; };

  const grain = document.createElement('canvas'); grain.width = grain.height = 256;
  { const gg = grain.getContext('2d'), im = gg.createImageData(256, 256); for (let i = 0; i < im.data.length; i += 4) { const v = rnd() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } gg.putImageData(im, 0, 0); }
  let grainPat = null;

  // the river's course and the calm line, sampled once per layout
  const N = 260, R = {};
  for (const k of ['land', 'port']) { const L = LAY[k]; R[k] = { cover: course(L.river, N), flat: Array.from({ length: N }, (_, i) => [lerp(L.flat[0], L.flat[1], i / (N - 1)), L.flat[2]]) }; }
  // the warm lights: a few, seeded once, resting on the water (s along the river, a small offset across it)
  const lights = [0.16, 0.29, 0.41, 0.53, 0.64, 0.77, 0.88].map((s) => ({ s: s + (rnd() - 0.5) * 0.04, off: (rnd() - 0.5) * 10, r: 2.6 + rnd() * 1.6, ph: rnd() * 6.28, sp: 0.8 + rnd() * 0.7, drift: 0.004 + rnd() * 0.006 }));
  // faint silver specks high in the sky, seeded once
  const specks = Array.from({ length: 40 }, () => ({ x: rnd(), y: rnd(), r: 0.6 + rnd() * 0.9, a: 0.1 + rnd() * 0.25, ph: rnd() * 6.28 }));

  const text = (s, x, y, px, wt, col, a, align = 'center') => {
    if (a <= 0.003) return;
    g.globalAlpha = clamp(a); g.font = font(px, wt); g.textAlign = align; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(4,8,16,0.9)'; g.shadowBlur = px * 0.45; g.fillStyle = col; g.fillText(s, x, y);
    g.shadowBlur = 0; g.globalAlpha = 1;
  };
  const runs = (parts, x, y, px, a) => { // [[text, weight, colour], ...] centred as one line
    if (a <= 0.003) return; const ws = parts.map(([s, wt]) => width(s, px, wt)), tot = ws.reduce((p, q) => p + q, 0); let cx = x - tot / 2;
    parts.forEach(([s, wt, col], i) => { text(s, cx, y, px, wt, col, a, 'left'); cx += ws[i]; });
  };
  const glow = (x, y, r, c, a) => { if (a <= 0.003) return; const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(c, a)); gr.addColorStop(0.25, rgba(c, a * 0.45)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const stroke = (P, col, lw, a) => { if (a <= 0.003 || P.length < 2) return; g.strokeStyle = rgba(col, a); g.lineWidth = lw; g.beginPath(); P.forEach((p, q) => (q ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); };

  function render(time, w, h) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
    renderer.setViewport(0, 0, w, h);
    if (cv.width !== w || cv.height !== h || !texture) { cv.width = w; cv.height = h; if (texture) texture.dispose();
      texture = new THREE.CanvasTexture(cv); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter; texture.magFilter = THREE.LinearFilter; mat.map = texture; mat.needsUpdate = true; grainPat = null; }
    const t = clamp(time, 0, meta.seconds), port = h > w, key = port ? 'port' : 'land', L = LAY[key];
    const sx = w / L.W, sy = h / L.H, c = clock(t);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;

    // phases: the cover words leave, the river settles into the calm line, the credits come up
    const out = sstep((t - T.out) / 0.7), k = s5((t - T.settle[0]) / (T.settle[1] - T.settle[0]));

    // ground: ink navy, a soft lift over the river, a vignette, grain
    const ry = lerp(L.river.reduce((p, q) => p + q[1], 0) / L.river.length, L.flat[2], k) / L.H;
    const bgc = g.createRadialGradient(w * 0.5, h * ry, 0, w * 0.5, h * ry, Math.max(w, h) * 0.8);
    bgc.addColorStop(0, '#18324c'); bgc.addColorStop(0.4, '#12263a'); bgc.addColorStop(1, '#060c15');
    g.fillStyle = bgc; g.fillRect(0, 0, w, h);
    if (!grainPat) grainPat = g.createPattern(grain, 'repeat');
    g.globalAlpha = 0.035; g.globalCompositeOperation = 'overlay'; g.fillStyle = grainPat; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';

    g.setTransform(sx, 0, 0, sy, 0, 0);
    g.lineCap = 'round'; g.lineJoin = 'round';

    // faint specks in the sky, dimming as the credits come up
    g.globalCompositeOperation = 'lighter';
    for (const p of specks) { const y = p.y * L.H * (port ? 0.55 : 0.6); if (y < L.H * 0.04) continue;
      g.fillStyle = rgba(RIVER, p.a * (0.75 + 0.25 * Math.sin(c * 1.3 + p.ph)) * (1 - 0.6 * k)); g.beginPath(); g.arc(p.x * L.W, y, p.r, 0, 6.2832); g.fill(); }
    g.globalCompositeOperation = 'source-over';

    // ---- the river and its four threads ----
    const C = R[key], base = new Array(N), nrm = new Array(N);
    for (let i = 0; i < N; i++) base[i] = [lerp(C.cover[i][0], C.flat[i][0], k), lerp(C.cover[i][1], C.flat[i][1], k)];
    for (let i = 0; i < N; i++) { const a = base[Math.max(0, i - 1)], b = base[Math.min(N - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; nrm[i] = [-dy / d, dx / d]; }
    const A = L.A * (1 - k), omega = 0.9, lane = 7 * k; // in the credits the threads lie in four lanes beside the river
    const theta = (j, u) => 2 * Math.PI * L.K * u + j * Math.PI / 2 - omega * c;
    const env = (u) => (k > 0 ? 1 : sstep(u / 0.06) * sstep((1 - u) / 0.06) * 0.85 + 0.15) * (1 - k) + k * sstep(u / 0.08) * sstep((1 - u) / 0.08);
    const pos = (j, i) => { const u = i / (N - 1), o = A * env(u) * Math.sin(theta(j, u)) + (j - 1.5) * lane, n = nrm[i]; return [base[i][0] + n[0] * o, base[i][1] + n[1] * o]; };
    const riverFade = (u) => (k > 0.001 ? lerp(1, sstep(u / 0.1) * sstep((1 - u) / 0.1), k) : 1);

    // glow pass (additive)
    g.globalCompositeOperation = 'lighter';
    for (const [lw, al] of [[48, 0.035], [22, 0.07], [9, 0.16]]) { g.strokeStyle = rgba(RIVER, al * (1 - 0.35 * k)); g.lineWidth = lw; g.beginPath(); base.forEach((p, q) => (q ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
    for (let j = 0; j < 4; j++) { const P = []; for (let i = 0; i < N; i++) P.push(pos(j, i)); stroke(P, TC[j], 12, 0.07); }
    g.globalCompositeOperation = 'source-over';

    // each thread is cut into runs behind and in front of the river; back runs first and dimmer, then the river, then front runs
    const runsB = [], runsF = [];
    for (let j = 0; j < 4; j++) { let cur = null;
      for (let i = 0; i < N - 1; i++) { const u = (i + 0.5) / (N - 1), f = k > 0.5 || Math.cos(theta(j, u)) >= 0;
        if (!cur || cur.f !== f || (k > 0.001 && i % 3 === 0)) { if (cur) cur.P.push(pos(j, i)); cur = { f, j, P: [pos(j, i)], u: u + 1.5 / N }; (f ? runsF : runsB).push(cur); }
        cur.P.push(pos(j, i + 1)); } }
    g.lineCap = 'butt';
    const edgeA = 0.9 * (1 - k);
    for (const Rn of runsB) { const fa = riverFade(Rn.u); stroke(Rn.P, mixc(NAVY, TC[Rn.j], 0.8), 2.2, fa); }
    // the river's core, a little brighter in its middle reach
    g.lineCap = 'round';
    stroke(base, mixc(RIVER, [255, 255, 255], 0.3), 2.6 + 0.4 * (1 - k), 0.92);
    // dark edges for every front run first, then their colours, so no edge cuts across a neighbouring run
    if (edgeA > 0.02) for (const Rn of runsF) stroke(Rn.P, [9, 17, 28], 5.8, edgeA * riverFade(Rn.u));
    for (const Rn of runsF) stroke(Rn.P, TC[Rn.j], 2.4 - 0.6 * k, riverFade(Rn.u));
    g.lineCap = 'round';

    // the warm lights on the water: each breathes, drifts a little downstream, and leaves a soft reflection
    g.globalCompositeOperation = 'lighter';
    for (const p of lights) { const s = clamp(p.s + p.drift * c, 0.02, 0.98), fi = s * (N - 1), i0 = Math.floor(fi), i1 = Math.min(N - 1, i0 + 1), fr = fi - i0;
      const b = [lerp(base[i0][0], base[i1][0], fr), lerp(base[i0][1], base[i1][1], fr)], n = nrm[i0];
      const off = p.off * (1 - k), x = b[0] + n[0] * off, y = b[1] + n[1] * off;
      const br = (0.82 + 0.18 * Math.sin(c * p.sp * 1.6 + p.ph)) * (1 - 0.25 * k);
      glow(x, y, p.r * 11, AMBER, 0.42 * br);
      g.save(); g.translate(x, y + 14); g.scale(0.35, 1); glow(0, 0, 26, AMBER, 0.16 * br); g.restore();
      g.fillStyle = rgba(mixc(AMBER, [255, 255, 255], 0.5), 0.95 * br); g.beginPath(); g.arc(x, y, p.r, 0, 6.2832); g.fill(); }
    g.globalCompositeOperation = 'source-over';

    // ---- the cover's words ----
    const a1 = 1 - out;
    const p1 = fit(W.title[0], L.t1[2], 600, L.tmax), p2 = fit(W.title[1], L.t2[2], 400, L.tmax);
    text(W.title[0], L.t1[0], L.t1[1] - 10 * out, p1, 600, PAPER, a1);
    text(W.title[1], L.t2[0], L.t2[1] - 10 * out, p2, 400, PAPER, a1);
    const subs = L.sub.length > 1 ? W.subp : [W.sub];
    L.sub.forEach((s, i) => text(subs[i], s[0], s[1] - 10 * out, fit(subs[i], s[2], 400, L.tmax), 400, SECOND, a1));
    // the caveat, from the first mention of 2027 (story editor, film 3 v0.3)
    text(W.spons, L.coverSpons[0], L.coverSpons[1] - 10 * out, L.coverSpons[2], 400, SECOND, a1 * 0.92);

    // ---- the credits ----
    const cA = (d) => sstep((t - T.cred - d) / 0.7);
    text(W.head, ...L.head.slice(0, 2), L.head[2], 400, SECOND, cA(0));
    if (L.src.length > 1) L.src.forEach((p, i) => runs([[W.srcp[i][0], 600, PAPER], [W.srcp[i][1], 400, PAPER]], p[0], p[1], L.srcPx, cA(0.2 + i * 0.1)));
    else runs([[W.src[0], 600, PAPER], [W.src[1], 400, PAPER]], L.src[0][0], L.src[0][1], fit(W.src.join(''), L.srcPx, 400, L.tmax), cA(0.2));
    text(W.addr, ...L.addr.slice(0, 2), fit(W.addr, L.addr[2], 600, L.tmax), 600, PAPER, cA(0.4));
    text(W.tradHead, ...L.trad.head.slice(0, 2), L.trad.head[2], 400, SECOND, cA(0.7));
    L.trad.rows.forEach(([ids, y], r) => { const parts = []; ids.forEach((m, q) => { if (q) parts.push(['  ·  ', 400, SECOND]); parts.push([W.trad[m], 600, rgba(mixc(TC[m], PAPERC, 0.4))]); });
      runs(parts, L.trad.head[0], y, L.trad.px, cA(0.85 + r * 0.1)); });
    text(W.voice, ...L.voice.slice(0, 2), L.voice[2], 400, SECOND, cA(1.2));
    text(W.made, ...L.made.slice(0, 2), fit(W.made, L.made[2], 400, L.tmax), 400, SECOND, cA(1.3));
    text(W.spons, ...L.spons.slice(0, 2), L.spons[2], 400, PAPER, cA(1.5) * 0.94);

    texture.needsUpdate = true;
    renderer.render(scene, camera);
  }
  function dispose() { if (texture) texture.dispose(); geo.dispose(); mat.dispose(); renderer.dispose(); }
  return { render, dispose };
}

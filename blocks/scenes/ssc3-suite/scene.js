// Make something new, the concert, join us: three beats of film 3 ("Brahmaputra: River of Songs") in one scene.
// 0 to 12 s, the creation lab: four threads of light, one for each lead tradition (Bodo, Mising, Koch-Rajbongshi,
// Bihu), come in from the edges and meet at one point, then are woven forward into one braid: the Brahmaputra Suite.
// As the braid grows it passes four markers, one movement for each tradition, and in each quarter that tradition's
// own thread leads (thicker, brighter). When the braid is whole a fine amber thread runs through it: the new work.
// 12 to 24 s, the concert: the braid lays itself down as the edge of a stage; three pools of light come up in turn
// over Roots (four separate groups of lights, each tradition as its keepers practise it), Meeting (the traditions'
// lights mingled with silver ones) and the Suite (one ensemble, under amber); the close names Mahabahu Brahmaputra.
// 24 to 30 s, join us: the stage edge draws together into one amber line under the address.
// No notation, no waveform, no melody drawn: the threads twist at an even rate. People only as lights.
// A lab scene component (see ../../lab/harness.js for the contract). render(t) is a pure function of t; the only
// randomness is a seeded PRNG used once in create. Apache-2.0. By cl-1.productions.ssc (account A), for film 3.
const SRC = { url: 'https://sevensistersconservatoire.org/get-involved/preparations/#vision', title: 'Preparations: the 2027 vision', publisher: 'Seven Sisters Conservatoire' };
export const meta = {
  id: 'ssc3-suite',
  title: 'The Brahmaputra Suite, the concert, join us',
  beat: 'Four threads, one per tradition, are woven into one braid, the Brahmaputra Suite, one movement for each; then a stage lights in turn (Roots, Meeting, Suite) for Saturday 5 June 2027; then the call to join us.',
  seconds: 30,
  sources: [
    { claim: 'A creation lab led by Bernardi Music Group; faculty and tradition-bearers co-write the Brahmaputra Suite, one movement per lead tradition, grown from its own melody or rhythm, credited to it (film 3 claims, 7)', ...SRC },
    { claim: 'Four lead traditions: Bodo, Mising, Koch-Rajbongshi, Bihu (film 3 claims, 6)', ...SRC },
    { claim: 'Workshop 31 May to 5 June 2027, in Assam; the venue is being chosen (film 3 claims, 8)', ...SRC },
    { claim: "Final concert Saturday 5 June 2027 in three parts: Roots, Meeting, the Brahmaputra Suite, closing with Dr Bhupen Hazarika's Mahabahu Brahmaputra (named only) (film 3 claims, 9)", ...SRC },
    { claim: 'Join us: cultural bodies and tradition-bearers, sponsors and partners, universities (film 3 claims, 11)', ...SRC },
    { claim: 'Subject to suitable sponsorship; sevensistersconservatoire.org/get-involved (film 3 claims, 12 and 13)', ...SRC },
  ],
};

// ---- the words, exactly, in one place (from film3/claims.md) ----
const W = {
  kick1: 'Make something new',
  title1: 'The Brahmaputra Suite',
  trad: ['Bodo', 'Mising', 'Koch-Rajbongshi', 'Bihu'],
  sub1: 'one movement for each tradition, credited to it',
  sub1p: ['one movement for each tradition,', 'credited to it'],
  lab: 'A creation lab led by Bernardi Music Group',
  kick2: 'The final concert',
  date: 'Saturday 5 June 2027',
  venue: 'In Assam, the venue is being chosen',
  spons: 'Subject to suitable sponsorship',
  parts: ['Roots', 'Meeting', 'Suite'],
  close: ["Closing with Dr Bhupen Hazarika's ", 'Mahabahu Brahmaputra'],
  join: 'Join us',
  addr: ['sevensistersconservatoire.org', '/get-involved'],
  roles: ['Cultural bodies and tradition-bearers', 'Sponsors and partners', 'Universities'],
  spons3: 'Subject to suitable sponsorship.',
};

// ---- when things happen (seconds from the scene's start); film spans: suite 0 to 12, concert 12 to 24, join 24 to 30 ----
const T = { enter: 0.4, front: [3.3, 8.2], amber: [8.3, 9.9], title: 8.5, sub: 9.4, lab: 10.1, toStage: 12.0, head2: 12.9,
  parts: [14.0, 16.6, 19.2], all: 21.8, close: 21.4, toJoin: 24.0, join: 24.7, end: 30 };

const FONT = '"SSC Inter", Inter, system-ui, sans-serif';
const PAPER = '#f3ead8', SECOND = '#c4cad8';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const AMBER = hex('#ffc857'), NAVY = hex('#0b1420'), SILVER = hex('#c4cad8'), PAPERC = hex(PAPER);
// one muted colour per tradition (none of them amber: amber is kept for the Suite alone)
const TC = ['#7fc4b8', '#9db7e8', '#e0a593', '#b9d9a8'].map(hex);
const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---- layouts in pixels (landscape 1280x720, portrait 720x1280); words stay out of the top 8% and the bottom 26% ----
const LAY = {
  land: { W: 1280, H: 720,
    kick1: [640, 104, 26], title1: [640, 166, 52], braid: { a: [230, 296], b: [1110, 296], bow: 0, K: 4.5, A: 20 },
    starts: [[-30, 132], [-30, 236], [-30, 372], [-30, 476]], c1: 170, c2: 100,
    label: { d: 58, alt: false, px: 28 }, sub1: [[640, 430, 28]], lab: [640, 474, 26],
    kick2: [640, 84, 26], date: [640, 128, 42], venue: [[640, 172, 26]], venueOne: true,
    rigY: 214, floorY: 410, stage: [220, 1060], partLabel: [452, 30], close: [[640, 500, 28]], closeOne: true,
    join: [640, 196, 78], addr: [[640, 292]], addrPx: 46, addrMax: 1120, ulGap: 30, roles: [[640, 384, 26]], rolesOne: true, spons3: [640, 438, 28] },
  port: { W: 720, H: 1280,
    kick1: [360, 136, 26], title1: [360, 196, 46], braid: { a: [360, 322], b: [360, 782], bow: 0, K: 2.6, A: 24 },
    starts: [[-30, 250], [-30, 470], [750, 250], [750, 470]], c1: 200, c2: 70,
    label: { d: 48, alt: true, px: 28 }, sub1: [[360, 838, 28], [360, 876, 28]], lab: [360, 922, 26],
    kick2: [360, 140, 26], date: [360, 196, 44], venue: [[360, 250, 28], [360, 292, 28]], venueOne: false,
    rigY: 392, floorY: 690, stage: [60, 660], partLabel: [740, 30], close: [[360, 812, 28], [360, 852, 28]], closeOne: false,
    join: [360, 330, 86], addr: [[360, 446], [360, 500]], addrPx: 44, addrMax: 640, ulGap: 30, roles: [[360, 604, 28], [360, 644, 28], [360, 684, 28]], rolesOne: false, spons3: [360, 762, 28] },
};

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const s5 = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
function prng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const cubic = (p0, p1, p2, p3, u) => { const v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; };

export async function create({ canvas, THREE }) {
  try { await Promise.all([400, 600].map(async (wt) => { const f = new FontFace('SSC Inter', `url(${new URL(`../newsreel-desk/fonts/inter-latin-${wt}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(wt) }); await f.load(); document.fonts.add(f); })); } catch (e) { /* system sans */ }
  const rnd = prng(5062027);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(1); renderer.setClearColor(0x0b1420, 1);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
  const geo = new THREE.PlaneGeometry(2, 2), mat = new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false });
  const quad = new THREE.Mesh(geo, mat); quad.frustumCulled = false; scene.add(quad);
  // the frame is drawn in 2D on its own canvas, then shown through three.js as one texture
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  let texture = null;
  const meas = document.createElement('canvas').getContext('2d');
  const font = (px, wt) => `${wt} ${px}px ${FONT}`;
  const fit = (text, px, wt, maxW) => { meas.font = font(px, wt); const w = meas.measureText(text).width; return w > maxW ? Math.floor(px * maxW / w) : px; };
  const width = (text, px, wt) => { meas.font = font(px, wt); return meas.measureText(text).width; };

  // grain, made once
  const grain = document.createElement('canvas'); grain.width = grain.height = 256;
  { const gg = grain.getContext('2d'), im = gg.createImageData(256, 256); for (let i = 0; i < im.data.length; i += 4) { const v = rnd() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } gg.putImageData(im, 0, 0); }
  let grainPat = null;

  // the performers, as lights: three groups, seeded once, laid out in units of the section half-width
  const perf = [[], [], []];
  for (let c = 0; c < 4; c++) for (let k = 0; k < 3; k++) perf[0].push({ x: (-0.72 + c * 0.48) + (k - 1) * 0.13 + (rnd() - 0.5) * 0.04, y: 0.25 + rnd() * 0.5, col: TC[c], ph: rnd() * 6.28, sp: 0.6 + rnd() * 0.6 });
  for (let i = 0; i < 8; i++) perf[1].push({ x: -0.84 + i * 0.24, y: 0.3 + rnd() * 0.45, col: i % 2 ? SILVER : TC[(i / 2) | 0], pair: i % 2 ? -1 : 1, ph: rnd() * 6.28, sp: 0.6 + rnd() * 0.6 });
  for (let i = 0; i < 12; i++) perf[2].push({ x: -0.86 + i * (1.72 / 11), y: 0.35 + 0.55 * Math.sin(Math.PI * i / 11), col: i % 3 === 2 ? SILVER : TC[i % 4], ph: rnd() * 6.28, sp: 0.6 + rnd() * 0.6 });

  // the line under the address, measured once per layout
  const ulx = {};
  for (const k of ['land', 'port']) { const L = LAY[k];
    const px = Math.min(...L.addr.map((_, i) => fit(L.addr.length > 1 ? W.addr[i] : W.addr.join(''), L.addrPx, 600, L.addrMax)));
    const tw = Math.max(...(L.addr.length > 1 ? W.addr : [W.addr.join('')]).map((s) => width(s, px, 600)));
    ulx[k] = { px, x0: L.addr[0][0] - tw / 2, x1: L.addr[0][0] + tw / 2, y: L.addr[L.addr.length - 1][1] + L.ulGap };
  }

  const text = (s, x, y, px, wt, col, a, align = 'center') => {
    if (a <= 0.003) return;
    g.globalAlpha = clamp(a); g.font = font(px, wt); g.textAlign = align; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(4,8,16,0.9)'; g.shadowBlur = px * 0.45; g.fillStyle = col; g.fillText(s, x, y);
    g.shadowBlur = 0; g.globalAlpha = 1;
  };
  const runs = (parts, x, y, px, col, a) => { // [[text, weight], ...] centred as one line
    if (a <= 0.003) return; const ws = parts.map(([s, wt]) => width(s, px, wt)), tot = ws.reduce((p, q) => p + q, 0); let cx = x - tot / 2;
    parts.forEach(([s, wt], i) => { text(s, cx, y, px, wt, col, a, 'left'); cx += ws[i]; });
  };
  const glow = (x, y, r, c, a) => { if (a <= 0.003) return; const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(c, a)); gr.addColorStop(0.25, rgba(c, a * 0.45)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const dot = (x, y, r, c, a) => { if (a <= 0.003) return; glow(x, y, r * 6, c, a * 0.5); g.fillStyle = rgba(mixc(c, [255, 255, 255], 0.55), a); g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); };

  const N = 200, NI = 60;
  function render(time, w, h) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
    renderer.setViewport(0, 0, w, h);
    if (cv.width !== w || cv.height !== h || !texture) { cv.width = w; cv.height = h; if (texture) texture.dispose();
      texture = new THREE.CanvasTexture(cv); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter; texture.magFilter = THREE.LinearFilter; mat.map = texture; mat.needsUpdate = true; grainPat = null; }
    const t = clamp(time, 0, meta.seconds), port = h > w, key = port ? 'port' : 'land', L = LAY[key];
    const sx = w / L.W, sy = h / L.H;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;

    // phases
    const k = s5((t - T.toStage) / 1.4), j = s5((t - T.toJoin) / 1.3);
    const out1 = sstep((t - T.toStage) / 0.45), in2 = sstep((t - T.head2) / 0.6), out2 = 1 - sstep((t - (T.toJoin - 0.1)) / 0.5);

    // ground: ink navy, a soft lift where the light is, a vignette, grain
    const bgc = g.createRadialGradient(w * 0.5, h * (port ? 0.42 : 0.45), 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.75);
    bgc.addColorStop(0, '#16304a'); bgc.addColorStop(0.45, '#12263a'); bgc.addColorStop(1, '#070d16');
    g.fillStyle = bgc; g.fillRect(0, 0, w, h);
    if (!grainPat) grainPat = g.createPattern(grain, 'repeat');
    g.globalAlpha = 0.035; g.globalCompositeOperation = 'overlay'; g.fillStyle = grainPat; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';

    g.setTransform(sx, 0, 0, sy, 0, 0);

    // ---- the strands: braid, then stage edge, then the line under the address ----
    const B = L.braid, front = s5((t - T.front[0]) / (T.front[1] - T.front[0]));
    const st = L.stage, U = ulx[key];
    const base = new Array(N), tan = new Array(N);
    const bd = [B.b[0] - B.a[0], B.b[1] - B.a[1]], bl = Math.hypot(bd[0], bd[1]), bn = [-bd[1] / bl, bd[0] / bl];
    for (let i = 0; i < N; i++) { const u = i / (N - 1), sb = Math.sin(Math.PI * u) * B.bow;
      const pb = [B.a[0] + bd[0] * u + bn[0] * sb, B.a[1] + bd[1] * u + bn[1] * sb];
      const pf = [lerp(st[0], st[1], u), L.floorY], pu = [lerp(U.x0, U.x1, u), U.y];
      const p1 = [lerp(pb[0], pf[0], k), lerp(pb[1], pf[1], k)]; base[i] = [lerp(p1[0], pu[0], j), lerp(p1[1], pu[1], j)]; }
    for (let i = 0; i < N; i++) { const a = base[Math.max(0, i - 1)], b = base[Math.min(N - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; tan[i] = [dx / d, dy / d]; }
    const omega = 0.55, spread = 5 * k * (1 - j);
    const theta = (i, u) => 2 * Math.PI * B.K * u + i * Math.PI / 2 - omega * t;
    const amp = (u) => B.A * (1 - k) * sstep(u / 0.05) * sstep((front - u) / 0.06) * sstep((1 - u) / 0.03 + 0.25);
    const pos = (i, idx) => { const u = idx / (N - 1), n = [-tan[idx][1], tan[idx][0]], o = amp(u) * Math.sin(theta(i, u)) + (i - 1.5) * spread; return [base[idx][0] + n[0] * o, base[idx][1] + n[1] * o]; };
    const nShow = Math.max(0, Math.min(N - 1, Math.floor(front * (N - 1))));
    const mk = [0, 1, 2, 3].map((m) => sstep((front - (m + 0.5) / 4) / 0.04) * (1 - out1)); // the four movement markers
    const emph = (i, u) => sstep((u - i / 4) / 0.03) * sstep(((i + 1) / 4 - u) / 0.03) * mk[i];
    const strandA = 1 - 0.8 * j;

    // the incoming threads, drawn from the edges to the point where the braid begins
    const heads = [0, 1, 2, 3].map((i) => s5((t - T.enter - i * 0.3) / 2.2));
    const inA = (1 - sstep((t - T.toStage) / 0.6)) * (1 - 0.45 * sstep((t - T.title) / 1.5));
    const inPts = [0, 1, 2, 3].map((i) => { const E = pos(i, 0), S = L.starts[i], dirx = S[0] < 0 ? 1 : -1;
      const c1 = [S[0] + dirx * L.c1, S[1]], c2 = [E[0] - tan[0][0] * L.c2, E[1] - tan[0][1] * L.c2];
      const P = []; for (let q = 0; q < NI; q++) { const u = q / (NI - 1); if (u > heads[i] + 1e-6) break; P.push(cubic(S, c1, c2, E, u)); } return P; });

    // glow pass (additive), then the cores sorted by depth so the strands pass over and under each other
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < 4; i++) {
      const paths = [];
      if (inA > 0.003 && inPts[i].length > 1) paths.push([inPts[i], inA]);
      if (nShow > 0) { const P = []; for (let q = 0; q <= nShow; q++) P.push(pos(i, q)); paths.push([P, strandA]); }
      for (const [P, a] of paths) for (const [lw, al] of [[22, 0.05], [9, 0.13]]) { g.strokeStyle = rgba(TC[i], al * a); g.lineWidth = lw; g.beginPath(); P.forEach((p, q) => (q ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
    }
    g.globalCompositeOperation = 'source-over';
    // the incoming cores, with a light at each moving head
    for (let i = 0; i < 4; i++) { const P = inPts[i]; if (inA <= 0.003 || P.length < 2) continue;
      g.strokeStyle = rgba(TC[i], 0.92 * inA); g.lineWidth = 2.6; g.beginPath(); P.forEach((p, q) => (q ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
      if (heads[i] < 0.999) { g.globalCompositeOperation = 'lighter'; dot(P[P.length - 1][0], P[P.length - 1][1], 3.2, TC[i], 0.9); g.globalCompositeOperation = 'source-over'; } }
    // the amber thread through the middle: the new work. It runs in once the braid is whole and stays to the end.
    const amberU = s5((t - T.amber[0]) / (T.amber[1] - T.amber[0]));
    const amberAt = Math.floor(amberU * (N - 1));
    if (amberAt > 0) { g.globalCompositeOperation = 'lighter';
      for (const [lw, al] of [[14 + 6 * j, 0.07 + 0.08 * j], [5, 0.22 + 0.12 * k + 0.12 * j]]) { g.strokeStyle = rgba(AMBER, al); g.lineWidth = lw; g.beginPath(); for (let q = 0; q <= amberAt; q++) (q ? g.lineTo(base[q][0], base[q][1]) : g.moveTo(base[q][0], base[q][1])); g.stroke(); }
      g.globalCompositeOperation = 'source-over'; g.strokeStyle = rgba(mixc(AMBER, PAPERC, 0.15), 0.9); g.lineWidth = 1.4 + 0.8 * k + 1.2 * j; g.beginPath(); for (let q = 0; q <= amberAt; q++) (q ? g.lineTo(base[q][0], base[q][1]) : g.moveTo(base[q][0], base[q][1])); g.stroke();
    }
    if (nShow > 0) {
      // each strand is cut into runs where it lies behind or in front (the crossings always pair one of each), and
      // where its movement begins or ends; back runs are drawn first and darker, front runs over them with a dark edge
      const runsB = [], runsF = [];
      for (let i = 0; i < 4; i++) { let cur = null;
        for (let q = 0; q < nShow; q++) { const u = (q + 0.5) / (N - 1), front1 = k > 0.5 || Math.cos(theta(i, u)) >= 0, e = emph(i, u) > 0.5 ? 1 : 0, key2 = (front1 ? 2 : 0) + e;
          if (!cur || cur.key !== key2) { if (cur) cur.P.push(pos(i, q)); cur = { key: key2, i, e: 0, front: front1, P: [pos(i, q)], n: 0 }; (front1 ? runsF : runsB).push(cur); }
          cur.e += emph(i, u); cur.n++; cur.P.push(pos(i, q + 1)); } }
      const outA = (1 - k) * 0.92; g.lineCap = 'butt';
      for (const R of [...runsB, ...runsF]) { const e = R.e / R.n, lw = (2.6 + 1.8 * e) * (1 - k) + 1.5 * k;
        const path = () => { g.beginPath(); R.P.forEach((p, q) => (q ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); };
        if (R.front && outA > 0.02) { g.strokeStyle = rgba([9, 17, 28], outA); g.lineWidth = lw + 3.6; path(); g.stroke(); }
        const br = (R.front ? 0.98 : 0.66) * (0.85 + 0.3 * e) * (1 - k) + 0.62 * k;
        const c = br > 1 ? mixc(TC[R.i], [255, 255, 255], br - 1) : mixc(NAVY, TC[R.i], br);
        g.strokeStyle = rgba(c, strandA); g.lineWidth = lw; path(); g.stroke(); }
      g.lineCap = 'round';
    }
    // the light running ahead of the amber thread
    if (amberU > 0.001 && amberU < 0.999) { g.globalCompositeOperation = 'lighter'; const p = base[amberAt]; glow(p[0], p[1], 46, AMBER, 0.55); g.globalCompositeOperation = 'source-over'; }
    // the four movement markers on the braid, each credited to its tradition
    for (let m = 0; m < 4; m++) { const a = mk[m]; if (a <= 0.003) continue; const idx = Math.round((m + 0.5) / 4 * (N - 1)), p = base[idx], n = [-tan[idx][1], tan[idx][0]];
      g.globalAlpha = a; g.fillStyle = '#0d1a2a'; g.strokeStyle = rgba(TC[m]); g.lineWidth = 2.2; g.beginPath(); g.arc(p[0], p[1], 17, 0, 6.2832); g.fill(); g.stroke(); g.globalAlpha = 1;
      text(String(m + 1), p[0], p[1] + 1, 19, 600, PAPER, a);
      const side = L.label.alt ? (m % 2 ? 1 : -1) : 1, lx = p[0] + n[0] * L.label.d * side, ly = p[1] + n[1] * L.label.d * side;
      const align = L.label.alt ? (lx < p[0] ? 'right' : 'left') : 'center';
      text(W.trad[m], lx, ly, L.label.px, 600, rgba(mixc(TC[m], PAPERC, 0.45)), a, align);
    }

    // ---- part 1 words ----
    const a1 = 1 - out1;
    text(W.kick1, ...L.kick1.slice(0, 2), L.kick1[2], 400, SECOND, sstep((t - 0.5) / 0.7) * a1);
    text(W.title1, ...L.title1.slice(0, 2), L.title1[2], 600, PAPER, sstep((t - T.title) / 0.7) * a1);
    const subs = L.sub1.length > 1 ? W.sub1p : [W.sub1];
    L.sub1.forEach((s, i) => text(subs[i], s[0], s[1], s[2], 400, PAPER, sstep((t - T.sub - i * 0.15) / 0.7) * a1 * 0.92));
    text(W.lab, ...L.lab.slice(0, 2), L.lab[2], 400, SECOND, sstep((t - T.lab) / 0.7) * a1);

    // ---- part 2: the stage ----
    const sw = (st[1] - st[0]) / 3, hw = sw * 0.42;
    const on = T.parts.map((p) => sstep((t - p) / 0.7));
    const I = [0, 1, 2].map((s) => { let v = on[s] * (s < 2 ? 1 - 0.62 * on[s + 1] : 1); v = Math.max(v, sstep((t - T.all) / 0.8) * (s === 2 ? 1 : 0.72)); return v * in2 * out2; });
    if (in2 * out2 > 0.003) {
      // the rig: a faint truss and three lamps
      g.strokeStyle = rgba(SILVER, 0.16 * in2 * out2); g.lineWidth = 1.2; g.beginPath(); g.moveTo(st[0] + 20, L.rigY - 8); g.lineTo(st[1] - 20, L.rigY - 8); g.stroke();
      g.globalCompositeOperation = 'lighter';
      for (let s = 0; s < 3; s++) { const cx = st[0] + sw * (s + 0.5), col = s === 2 ? AMBER : PAPERC, v = I[s];
        dot(cx, L.rigY, 3, col, 0.25 * in2 * out2 + 0.75 * v);
        if (v > 0.003) {
          const gr = g.createLinearGradient(0, L.rigY, 0, L.floorY); gr.addColorStop(0, rgba(col, 0.02 * v)); gr.addColorStop(1, rgba(col, (s === 2 ? 0.27 : 0.15) * v));
          g.fillStyle = gr; g.beginPath(); g.moveTo(cx - 7, L.rigY + 4); g.lineTo(cx + 7, L.rigY + 4); g.lineTo(cx + hw, L.floorY); g.lineTo(cx - hw, L.floorY); g.closePath(); g.fill();
          g.save(); g.translate(cx, L.floorY); g.scale(1, 0.14); glow(0, 0, hw * 1.25, col, 0.42 * v); g.restore();
        }
        // the performers, as lights
        const pa = on[s] * in2 * out2 * (0.45 + 0.55 * I[s] / Math.max(0.001, on[s] * in2 * out2));
        if (pa > 0.003) for (const p of perf[s]) { let x = cx + p.x * hw, y = L.floorY - 12 - p.y * (port ? 26 : 30);
          if (s === 1) x += p.pair * (0.03 + 0.03 * Math.sin(t * 0.8 + p.ph)) * hw * sstep((t - T.parts[1] - 0.4) / 1.5);
          y += Math.sin(t * p.sp + p.ph) * 1.2;
          const r = port ? 3.2 : 3.6, br = 0.75 + 0.25 * Math.sin(t * p.sp * 1.3 + p.ph);
          dot(x, y, r, p.col, pa * br);
          g.save(); g.translate(x, L.floorY + 7); g.scale(1, 0.3); glow(0, 0, 10, p.col, pa * 0.22); g.restore(); }
      }
      g.globalCompositeOperation = 'source-over';
      for (let s = 0; s < 3; s++) text(W.parts[s], st[0] + sw * (s + 0.5), L.partLabel[0], L.partLabel[1], 600, PAPER, in2 * out2 * (0.38 + 0.62 * I[s] / Math.max(0.001, in2 * out2)));
    }
    // part 2 words
    const hA = (d) => sstep((t - T.head2 - d) / 0.6) * out2;
    text(W.kick2, ...L.kick2.slice(0, 2), L.kick2[2], 400, SECOND, hA(0));
    text(W.date, ...L.date.slice(0, 2), L.date[2], 600, PAPER, hA(0.2));
    if (L.venueOne) text(`${W.venue} · ${W.spons}`, ...L.venue[0].slice(0, 2), L.venue[0][2], 400, PAPER, hA(0.4) * 0.92);
    else { text(W.venue, ...L.venue[0].slice(0, 2), L.venue[0][2], 400, PAPER, hA(0.4) * 0.92); text(W.spons, ...L.venue[1].slice(0, 2), L.venue[1][2], 400, PAPER, hA(0.55) * 0.92); }
    const cA = sstep((t - T.close) / 0.7) * out2;
    if (L.closeOne) runs([[W.close[0], 400], [W.close[1], 600]], ...L.close[0].slice(0, 2), L.close[0][2], PAPER, cA);
    else { text(W.close[0].trim(), ...L.close[0].slice(0, 2), L.close[0][2], 400, PAPER, cA); text(W.close[1], ...L.close[1].slice(0, 2), L.close[1][2], 600, PAPER, sstep((t - T.close - 0.2) / 0.7) * out2); }

    // ---- part 3: join us ----
    const jA = (d) => sstep((t - T.join - d) / 0.6);
    text(W.join, ...L.join.slice(0, 2), L.join[2], 600, PAPER, jA(0));
    if (L.addr.length > 1) L.addr.forEach((p, i) => text(W.addr[i], p[0], p[1], U.px, 600, PAPER, jA(0.25 + i * 0.12)));
    else text(W.addr.join(''), L.addr[0][0], L.addr[0][1], U.px, 600, PAPER, jA(0.25));
    if (L.rolesOne) text(W.roles.join(' · '), ...L.roles[0].slice(0, 2), L.roles[0][2], 400, SECOND, jA(0.7));
    else L.roles.forEach((p, i) => text(W.roles[i], p[0], p[1], p[2], 400, SECOND, jA(0.7 + i * 0.12)));
    text(W.spons3, ...L.spons3.slice(0, 2), L.spons3[2], 400, PAPER, jA(1.1) * 0.92);

    texture.needsUpdate = true;
    renderer.render(scene, camera);
  }
  function dispose() { if (texture) texture.dispose(); geo.dispose(); mat.dispose(); renderer.dispose(); }
  return { render, dispose };
}

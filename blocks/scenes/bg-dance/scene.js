// Bagurumba at Bwisagu, as abstract movement: a scene block for film 6, "Bagurumba". Silent.
// 0 to 9 s: ribbons of spring colour sweep slowly across the frame in wide, unhurried arcs, with small lights carried
// along them, under "Bagurumba, or Bardwisikhla" and "The best-known Bodo dance, danced at Bwisagu, the Bodo New Year,
// in mid-April". 9 to 16 s: the ribbons loosen into a wide field of small lights that sway together as one, under
// "10,000+ dancers performed Bagurumba together in Guwahati", "January 2026".
// No figures of people, no children, nothing ritual or sacred: only colour, light and movement. No beat in the motion
// (the sway is slow and smooth) and no music. One amber: the leading light of the first ribbon.
// Words only from film6/claims.md (claims 1, 2 and 5; the event's name is to confirm and is left out).
// A lab scene component (see ../../lab/harness.js): render(t) is a pure function of t; the only randomness is a seeded
// PRNG used once in create. Apache-2.0. By cl-1.productions.ssc (bg-dance), for film 6.
const CARD = { url: 'https://sevensistersconservatoire.org/get-involved/preparations/#traditions', title: 'Road to May 2027: the traditions (Bodo cards)', publisher: 'Seven Sisters Conservatoire' };
export const meta = {
  id: 'bg-dance',
  title: 'Bagurumba at Bwisagu, and 10,000 together',
  beat: 'Ribbons of spring colour sweep across the frame with small lights carried along them: "Bagurumba, or Bardwisikhla", the best-known Bodo dance, danced at Bwisagu, the Bodo New Year, in mid-April (0 to 9 s); the ribbons loosen into a wide field of lights swaying together: 10,000+ dancers in Guwahati, January 2026 (9 to 16 s). Abstract: no figures.',
  seconds: 16,
  sources: [
    { claim: 'Claim 1: Bagurumba, also called Bardwisikhla, is the best-known dance of the Bodo people (film6/claims.md)', ...CARD },
    { claim: 'Claim 2: it is danced at Bwisagu, the Bodo New Year, in mid-April (film6/claims.md)', ...CARD },
    { claim: 'Bwisagu, the Bodo New Year (cited by the conservatoire\'s card)', url: 'https://en.wikipedia.org/wiki/Bwisagu', title: 'Bwisagu', publisher: 'Wikipedia' },
    { claim: 'Claim 5: in January 2026 more than 10,000 dancers performed Bagurumba together in Guwahati (The Pioneer); the event\'s name is left out (film6/claims.md)', ...CARD },
  ],
};

const FONT = '"SSC Inter", Inter, system-ui, sans-serif';
const PAPER = '#f3ead8', SECOND = '#c4cad8', AMBER = '#ffc857';
// spring colours, in the ink family (the Bodo blue of ssc3-four first); none amber
const RIB = ['#8fc1e3', '#b9d9a8', '#e0a593', '#b9bde8', '#7fc4b8'];

// The words, exactly (film6/claims.md, claims 1, 2 and 5).
const W = {
  title: 'Bagurumba, or Bardwisikhla', titleP: ['Bagurumba,', 'or Bardwisikhla'],
  known: 'The best-known Bodo dance', bwisagu: 'danced at Bwisagu, the Bodo New Year, in mid-April', bwisaguP: ['danced at Bwisagu, the Bodo New Year,', 'in mid-April'],
  num: '10,000+', together: 'dancers performed Bagurumba together in Guwahati', togetherP: ['dancers performed Bagurumba', 'together in Guwahati'], when: 'January 2026',
};

// When (seconds). Film spans: dance [0, 9], together [9, 16].
const T = { title: [-0.3, 8.8], known: [1.6, 8.8], bwisagu: [3.0, 8.8], loosen: [8.6, 10.6], num: [9.6, 16.5], end: 16 };

// Layouts in pixels; words out of the top 8% and the bottom 26%.
// band: the ribbons' middle y and spread; field: the lights' field [x0, x1, yTop, yBottom]
const LAY = {
  land: { W: 1280, H: 720, title: [[640, 108]], tPx: 56, known: [[640, 172]], bw: [[640, 212]], subPx: 32, band: [372, 104, 62],
    num: [640, 150, 120], tog: [[640, 236]], togPx: 32, when: [640, 280, 28], field: [40, 1240, 328, 530], cols: 104, rows: 19 },
  port: { W: 720, H: 1280, title: [[360, 170], [360, 236]], tPx: 58, known: [[360, 316]], bw: [[360, 366], [360, 406]], subPx: 32, band: [660, 150, 60],
    num: [360, 230, 128], tog: [[360, 330], [360, 372]], togPx: 32, when: [360, 424, 30], field: [24, 696, 478, 936], cols: 52, rows: 38 },
};

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const s5 = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
const win = (t, a, b, fi = 0.7, fo = 0.5) => Math.min(sstep((t - a) / fi), 1 - sstep((t - (b - fo)) / fo));
function prng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };

export async function create({ canvas, THREE, reduced }) {
  try { await Promise.all([400, 600].map(async (wt) => { const f = new FontFace('SSC Inter', `url(${new URL(`../newsreel-desk/fonts/inter-latin-${wt}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(wt) }); await f.load(); document.fonts.add(f); })); } catch (e) { /* system sans */ }
  const rnd = prng(14042026);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(1);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pic = document.createElement('canvas'); pic.width = 1280; pic.height = 720;
  const g = pic.getContext('2d');
  const texture = new THREE.CanvasTexture(pic); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter;
  const geo = new THREE.PlaneGeometry(2, 2), mat = new THREE.MeshBasicMaterial({ map: texture, depthTest: false, depthWrite: false });
  scene.add(new THREE.Mesh(geo, mat));

  // ---- seeded once: grounds, sprites, the ribbons' shapes, the carried lights, the field ----
  const ground = {};
  for (const [k, w, h] of [['land', 1280, 720], ['port', 720, 1280]]) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d');
    const lg = q.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, '#0b1420'); lg.addColorStop(0.55, '#13283c'); lg.addColorStop(1, '#0d1a28');
    q.fillStyle = lg; q.fillRect(0, 0, w, h);
    // a faint spring dawn low in the frame
    const dg = q.createRadialGradient(w / 2, h * 0.62, 0, w / 2, h * 0.62, Math.max(w, h) * 0.6);
    dg.addColorStop(0, 'rgba(120,170,160,0.10)'); dg.addColorStop(1, 'rgba(120,170,160,0)'); q.fillStyle = dg; q.fillRect(0, 0, w, h);
    const rg = q.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.2, w / 2, h * 0.45, Math.max(w, h) * 0.75);
    rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(3,6,12,0.55)'); q.fillStyle = rg; q.fillRect(0, 0, w, h);
    const id = q.getImageData(0, 0, w, h), d = id.data; const nr = prng(57 + w);
    for (let i = 0; i < d.length; i += 4) { const n = (nr() - 0.5) * 5; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    q.putImageData(id, 0, 0); ground[k] = c;
  }
  const sprite = (hex) => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'); const [r, gg, b] = rgb(hex);
    const gr = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.1, `rgba(${Math.min(255, r + 40)},${Math.min(255, gg + 40)},${Math.min(255, b + 40)},1)`);
    gr.addColorStop(0.25, `rgba(${r},${gg},${b},0.5)`); gr.addColorStop(0.55, `rgba(${r},${gg},${b},0.12)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return c; };
  const SPR = { amber: sprite(AMBER), paper: sprite(PAPER), rib: RIB.map(sprite) };
  const glow = (spr, x, y, r, a) => { if (a <= 0.002) return; g.globalAlpha = clamp(a); g.drawImage(spr, x - r, y - r, r * 2, r * 2); };

  // ribbons: each a slow travelling curve with its own wavelength, speed, sweep and width
  const ribbons = RIB.map((col, i) => ({ col, ci: i, off: (i - 2) / 2, k1: 0.0042 + rnd() * 0.0022, k2: 0.011 + rnd() * 0.006, w1: 0.45 + rnd() * 0.25, w2: 0.8 + rnd() * 0.3,
    p1: rnd() * 6.28, p2: rnd() * 6.28, amp: 0.75 + rnd() * 0.5, wid: 10 + rnd() * 10, sw: 0.35 + rnd() * 0.2, sp: rnd() * 6.28 }));
  const ribY = (R, L, x, t, port) => { const [cy, spread, amp] = L.band, A = amp * R.amp * (port ? 1.5 : 1);
    const sweep = Math.sin(t * R.sw + R.sp) * spread * 0.6; // the whole ribbon rises and falls in a slow arc
    return cy + R.off * spread * 0.55 + sweep + A * Math.sin(x * R.k1 + t * R.w1 + R.p1) + A * 0.35 * Math.sin(x * R.k2 - t * R.w2 + R.p2); };
  const ribW = (R, x, W0, t) => { const u = x / W0; return R.wid * (0.35 + 0.65 * Math.sin(Math.PI * clamp(u))) * (0.8 + 0.2 * Math.sin(t * 0.7 + R.p1 + u * 4)); };
  // the lights carried along the ribbons (and, later, the field): one list, seeded once
  const NL = 2000, NRIB = 900, lights = [];
  for (let i = 0; i < NL; i++) lights.push({ r: i % RIB.length, u: rnd(), sp: 0.03 + rnd() * 0.05, dy: (rnd() - 0.5) * 2, s: 0.6 + rnd() * 0.8, ph: rnd() * 6.28, jx: (rnd() - 0.5) * 0.7, jy: (rnd() - 0.5) * 0.7, b: 0.75 + rnd() * 0.5 });

  const font = (px, wt) => `${wt} ${px}px ${FONT}`;
  const text = (s, x, y, px, wt, col, a, align = 'center') => { if (a <= 0.003) return; g.globalAlpha = clamp(a); g.font = font(px, wt); g.textAlign = align; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(4,8,16,0.95)'; g.shadowBlur = px * 0.5; g.fillStyle = col; g.fillText(s, x, y); g.shadowBlur = 0; };
  const lines = (arr, pos, px, wt, col, a, dy = 0) => arr.forEach((s, i) => text(s, pos[i][0], pos[i][1] + dy, px, wt, col, a));

  function render(time, w, h) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false); renderer.setViewport(0, 0, w, h);
    let t = clamp(time, 0, meta.seconds); if (reduced) t = t < 9 ? 7.5 : meta.seconds;
    const port = h > w, key = port ? 'port' : 'land', L = LAY[key];
    if (pic.width !== L.W || pic.height !== L.H) { pic.width = L.W; pic.height = L.H; texture.dispose(); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(ground[key], 0, 0);

    const loosen = s5((t - T.loosen[0]) / (T.loosen[1] - T.loosen[0]));
    const inA = sstep((t + 0.6) / 1.2);
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';

    // ---------- the ribbons ----------
    const ribA = inA * (1 - loosen);
    if (ribA > 0.003) {
      const step = port ? 10 : 12;
      ribbons.forEach((R) => {
        // how far across the ribbon has reached: each sweeps in from the left, one after another
        const reach = (L.W + 80) * s5((t + 0.7 - R.ci * 0.3) / 2.2) - 40;
        const top = [], bot = [];
        for (let x = -40; x <= reach; x += step) { const y = ribY(R, L, x, t, port), hw = ribW(R, x, L.W, t); top.push([x, y - hw]); bot.push([x, y + hw]); }
        if (top.length < 2) return;
        // the body: a soft translucent band
        g.globalAlpha = 0.16 * ribA; g.fillStyle = R.col; g.beginPath();
        top.forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); for (let j = bot.length - 1; j >= 0; j--) g.lineTo(bot[j][0], bot[j][1]); g.closePath(); g.fill();
        // the edges, finer and brighter, like the light along a fold of cloth
        for (const [edge, a] of [[top, 0.55], [bot, 0.3]]) { g.globalAlpha = a * ribA; g.strokeStyle = R.col; g.lineWidth = 1.6; g.beginPath(); edge.forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
        // a soft wide glow under it
        g.globalAlpha = 0.05 * ribA; g.lineWidth = 46; g.beginPath(); for (let j = 0; j < top.length; j++) { const y = (top[j][1] + bot[j][1]) / 2; j ? g.lineTo(top[j][0], y) : g.moveTo(top[j][0], y); } g.stroke();
        // the leading light: amber on the first ribbon (the one amber), the ribbon's own colour on the others
        if (reach < L.W + 30) { const y = ribY(R, L, reach, t, port); glow(R.ci === 0 ? SPR.amber : SPR.rib[R.ci], reach, y, R.ci === 0 ? 40 : 24, ribA); }
      });
    }

    // ---------- the lights: carried along the ribbons, then loosening into one field that sways together ----------
    const [fx0, fx1, fy0, fy1] = L.field, cols = L.cols, rows = L.rows, nField = cols * rows;
    const fieldA = sstep((t - T.loosen[0] - 0.3) / 1.2);
    // the field sways as one: a slow wide sweep left and right, with a gentle wave running back through the rows
    const sway = (row, col) => Math.sin(t * 1.15 - row * 0.32 + col * 0.04) * (port ? 10 : 14);
    const lift = (row, col) => Math.sin(t * 1.15 * 2 - row * 0.32 + col * 0.04 + 1.2) * 3.2;
    const n = Math.min(NL, nField);
    for (let i = 0; i < NL; i++) {
      const p = lights[i], R = ribbons[p.r];
      // on its ribbon
      const reach = (L.W + 80) * s5((t + 0.7 - R.ci * 0.3) / 2.2) - 40;
      const xr = ((p.u * (L.W + 80) + t * p.sp * 260) % (L.W + 80)) - 40;
      const yr = ribY(R, L, xr, t, port) + p.dy * ribW(R, xr, L.W, t) * 0.9;
      let x = xr, y = yr, a = (i < NRIB && xr < reach ? 0.55 : 0) * inA, spr = SPR.rib[p.r], r = 7 * p.s;
      if (i < n && loosen > 0) {
        // its place in the field: rows recede upward (smaller, closer together), columns spread wider at the front
        const row = Math.floor(i / cols), col = i % cols, v = row / (rows - 1), depth = lerp(0.5, 1, v);
        const fy = lerp(fy0, fy1, Math.pow(v, 1.3)), cx = (fx0 + fx1) / 2, half = (fx1 - fx0) / 2 * lerp(0.78, 1, v), gap = 2 * half / (cols - 1);
        const fx = cx + (col / (cols - 1) - 0.5) * 2 * half + p.jx * gap, fyj = fy + p.jy * (fy1 - fy0) / rows;
        const tx = fx + sway(row, col) * depth, ty = fyj + lift(row, col) * depth;
        const k = s5((loosen - (p.u * 0.35)) / 0.65);
        if (i >= NRIB) { x = tx; y = ty; } else { x = lerp(xr, tx, k); y = lerp(yr, ty, k); }
        r = lerp(r, (port ? 6.5 : 7) * depth * p.s, k);
        // the ribbons' colours keep flowing through the field, in slow diagonal bands
        const band = ((col / cols) * 2.2 + row * 0.035 - t * 0.22) % 1, bi = Math.floor(((band + 1) % 1) * RIB.length * 2);
        if (k > 0.5) spr = bi % 2 ? SPR.paper : SPR.rib[(bi >> 1) % RIB.length];
        const shine = 0.75 + 0.25 * Math.sin(t * 1.15 - row * 0.32 + col * 0.04 + 0.6);
        const fa = (0.4 + 0.55 * depth) * p.b * shine * fieldA;
        a = i >= NRIB ? fa * sstep((loosen - 0.3 - p.u * 0.4) / 0.3) : lerp(a, fa, k);
      } else if (i >= n) a *= 1 - loosen;
      glow(spr, x, y, r, a);
    }
    g.globalCompositeOperation = 'source-over';

    // ---------- words ----------
    const tA = win(t, T.title[0], T.title[1]), kA = win(t, T.known[0], T.known[1]), bA = win(t, T.bwisagu[0], T.bwisagu[1]);
    lines(port ? W.titleP : [W.title], L.title, L.tPx, 600, PAPER, tA, (1 - tA) * 10);
    lines([W.known], L.known, L.subPx, 600, SECOND, kA, (1 - kA) * 8);
    lines(port ? W.bwisaguP : [W.bwisagu], L.bw, L.subPx, 400, SECOND, bA, (1 - bA) * 8);
    const nA = win(t, T.num[0], T.num[1], 0.9), gA = win(t, T.num[0] + 0.7, T.num[1], 0.8), wA = win(t, T.num[0] + 1.4, T.num[1], 0.8);
    text(W.num, L.num[0], L.num[1] + (1 - nA) * 12, L.num[2], 600, PAPER, nA);
    lines(port ? W.togetherP : [W.together], L.tog, L.togPx, 400, SECOND, gA, (1 - gA) * 8);
    text(W.when, L.when[0], L.when[1] + (1 - wA) * 6, L.when[2], 400, SECOND, wA);

    g.globalAlpha = 1; texture.needsUpdate = true; renderer.render(scene, camera);
  }
  function dispose() { texture.dispose(); geo.dispose(); mat.dispose(); renderer.dispose(); }
  return { render, dispose };
}

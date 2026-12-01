// Learn from the keepers, then the four traditions: a scene block for film 3, "Brahmaputra: River of Songs".
// Part 1 (0 to 10 s), a tradition lab: lights drift in from all sides and gather in a circle round one amber light, the
// keeper. The keeper's light goes out to the circle in slow rings, and each light in turn answers it with a small pulse
// back to the middle. Then roots grow down from the circle: roots first, before anything is arranged.
// Part 2 (10 to 22 s), four lead traditions: the circle's lights stream away and the amber keeper's light leads four bands
// of light across the frame, one after another, each in its own colour, drawing its name and its instruments (simple line
// drawings) as it passes. They end as four parallel bands, flowing like rivers. People are lights only; amber is only ever
// the keepers' light. A lab scene component (see ../harness.js): render(t) is a pure function of t; all randomness is
// seeded once in create. Everything is drawn on one 2D canvas, shown through three.js as a texture. Apache-2.0.
export const meta = {
  id: 'ssc3-four',
  title: 'Learn from the keepers: four traditions',
  beat: 'A tradition lab as a circle of lights round one amber keeper, who teaches while the circle answers, with roots first; then the keeper\'s light leads four bands across the frame, Bodo, Mising, Koch-Rajbongshi and Bihu, each with its name and instruments, ending as four parallel rivers.',
  seconds: 22,
  sources: [
    { claim: 'Each day a tradition lab, taught by its own keepers to everyone, faculty included', url: 'https://sevensistersconservatoire.org/get-involved/preparations/#vision', title: 'Road to May 2027: Our 2027 vision ("Learn from the keepers")', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Roots first: each tradition learned and recorded as its keepers practise it, with their consent, before anything is arranged', url: 'https://sevensistersconservatoire.org/get-involved/preparations/#vision', title: 'Road to May 2027: Our 2027 vision ("What we promise the traditions")', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Four lead traditions: Bodo (Bagurumba with the kham, sifung and serja); Mising (Oi Nitom); Koch-Rajbongshi (Kushan Gaan, led on the one-string bena); Bihu (the dhol and pepa)', url: 'https://sevensistersconservatoire.org/get-involved/preparations/#vision', title: 'Road to May 2027: Our 2027 vision ("Four lead traditions")', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Drawing reference: kham, a long cylindrical drum of wood and skin; sifung, a long bamboo flute with five holes; serja, a bowed instrument of wood and skin, violin-like, with a round body and a scroll bent forward', url: 'https://en.wikipedia.org/wiki/Bagurumba', title: 'Bagurumba', publisher: 'Wikipedia' },
    { claim: 'Drawing reference: sifung, a side-blown bamboo flute, longer than usual, with five finger holes', url: 'https://en.wikipedia.org/wiki/Sifung', title: 'Sifung', publisher: 'Wikipedia' },
    { claim: 'Drawing reference: the Assamese dhol, a wooden barrel with both ends covered in hide, tensioned by interwoven straps, played with a bamboo stick and the bare hand', url: 'https://en.wikipedia.org/wiki/Dhol', title: 'Dhol', publisher: 'Wikipedia' },
    { claim: 'Drawing reference: the pepa, a hornpipe usually made with the horn of a buffalo', url: 'https://en.wikipedia.org/wiki/Pepa_(musical_instrument)', title: 'Pepa (musical instrument)', publisher: 'Wikipedia' },
    { claim: 'Drawing reference: the bena, an instrument made of bamboo, with one string, bowed', url: 'https://en.wikipedia.org/wiki/Kushan_dance', title: 'Kushan dance', publisher: 'Wikipedia' },
  ],
};

const FONT = '"SSC Inter", Inter, system-ui, sans-serif';
const PAPER = '#f3ead8', SECOND = '#c4cad8', DIM = '#a9b2c4', AMBER = '#ffc857';

// The words, exactly, in one place (film3/claims.md, claims 4, 5 and 6).
const W = {
  lab: 'Tradition labs',
  labSub: 'taught by its own keepers to everyone, faculty included',
  roots: 'Roots first',
  rootsSub: 'each tradition learned and recorded as its keepers practise it, with their consent, before anything is arranged',
  four: 'Four lead traditions',
};
// The four bands, top to bottom: name, practice, colour, instruments (drawn left to right).
const BANDS = [
  { name: 'Bodo', practice: 'Bagurumba', col: '#8fc1e3', inst: [['kham', 'kham'], ['sifung', 'sifung'], ['serja', 'serja']] },
  { name: 'Mising', practice: 'Oi Nitom', col: '#b9d9a8', inst: [] },
  { name: 'Koch-Rajbongshi', practice: 'Kushan Gaan', col: '#b9bde8', inst: [['bena', 'one-string bena']] },
  { name: 'Bihu', practice: '', col: PAPER, inst: [['dhol', 'dhol'], ['pepa', 'pepa']] },
];

// When (seconds). Part 1: the lab; part 2: the four bands.
const T = { gather: [0.2, 3.2], lab: [1.4, 6.9], teach: [3.4, 4.6, 5.8], answer: [4.2, 7.0], roots: [6.9, 9.6], rootsWords: [7.1, 9.7],
  out: [9.4, 10.8], four: [10.1, 12.3], band0: 11.0, bandStep: 2.35, cross: 2.1, rivers: 20.2, end: 22 };

// Layouts in pixels. Nothing in the top 8% or the bottom 26% (captions and the label live there).
const LAY = {
  land: { W: 1280, H: 720, ring: [400, 286, 148], words: { x: 690, y: 236, px: 54, sub: 29, w: 520 }, rootDepth: 84,
    four: [640, 332, 46], slot0: 78, slot: 114, name: [84, 34, 32], instY: 34, instX: [430, 1216], iscale: 1.15, river: 82, scale: 1 },
  port: { W: 720, H: 1280, ring: [360, 372, 166], words: { x: 360, y: 694, px: 52, sub: 29, w: 620 }, rootDepth: 92,
    four: [360, 596, 46], slot0: 104, slot: 206, name: [44, 30, 36], instY: 84, instX: [44, 676], iscale: 1.1, river: 182, scale: 1.12 },
};

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const s5 = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
const win = (t, a, b, fi = 0.6, fo = 0.5) => Math.min(sstep((t - a) / fi), 1 - sstep((t - (b - fo)) / fo));
function prng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };

// ---- the instruments: simple line drawings, centred on (0, 0), about 1 unit = 1 px at scale 1. w is the drawn width. ----
const INST = {
  // a long cylindrical drum of wood and skin, laced from end to end
  kham: { w: 124, draw(g) {
    g.beginPath(); g.moveTo(-54, -15); g.quadraticCurveTo(0, -19, 54, -15); g.moveTo(-54, 15); g.quadraticCurveTo(0, 19, 54, 15); g.stroke();
    g.beginPath(); g.ellipse(-54, 0, 6, 15, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.ellipse(54, 0, 6, 15, 0, -Math.PI / 2, Math.PI / 2); g.stroke();
    g.save(); g.globalAlpha *= 0.55; g.lineWidth *= 0.7; g.beginPath();
    for (let i = 0; i <= 9; i++) { const x = -50 + i * 100 / 9, y = (i % 2 ? 1 : -1) * 14.5; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
  } },
  // a long bamboo flute, blown from the side, with five finger holes and its nodes
  sifung: { w: 168, draw(g) {
    g.beginPath(); g.roundRect(-82, -5, 164, 10, 5); g.stroke();
    g.save(); g.globalAlpha *= 0.6; g.beginPath(); for (const x of [-46, 30]) { g.moveTo(x, -5); g.lineTo(x, 5); } g.stroke(); g.restore();
    g.beginPath(); g.ellipse(-62, 0, 3.2, 2.2, 0, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-4 + i * 13, 0, 1.9, 0, Math.PI * 2); g.fill(); }
  } },
  // bowed, violin-like: a round body, a neck and a scroll bent forward; its bow beside it
  serja: { w: 64, draw(g) {
    g.beginPath(); g.arc(-4, 20, 16, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(-7, 5); g.lineTo(-7, -30); g.moveTo(-1, 5); g.lineTo(-1, -30); g.stroke();
    g.beginPath(); g.moveTo(-7, -30); g.bezierCurveTo(-8, -40, 2, -46, 7, -40); g.bezierCurveTo(10, -36, 6, -32, 3, -34); g.stroke();
    g.save(); g.globalAlpha *= 0.6; g.lineWidth *= 0.7; g.beginPath(); g.moveTo(-4, 14); g.lineTo(-4, -30); g.stroke(); g.restore();
    g.beginPath(); g.moveTo(14, -34); g.quadraticCurveTo(26, 4, 18, 38); g.stroke();
    g.save(); g.globalAlpha *= 0.55; g.lineWidth *= 0.6; g.beginPath(); g.moveTo(15, -32); g.lineTo(18, 36); g.stroke(); g.restore();
  } },
  // a wooden barrel, hide on both ends, interwoven straps; a bamboo stick
  dhol: { w: 112, draw(g) {
    g.beginPath(); g.moveTo(-38, -21); g.quadraticCurveTo(0, -29, 38, -21); g.moveTo(-38, 21); g.quadraticCurveTo(0, 29, 38, 21); g.stroke();
    g.beginPath(); g.ellipse(-38, 0, 8, 21, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.ellipse(38, 0, 8, 21, 0, -Math.PI / 2, Math.PI / 2); g.stroke();
    g.save(); g.globalAlpha *= 0.55; g.lineWidth *= 0.7; g.beginPath();
    for (let i = 0; i <= 8; i++) { const x = -36 + i * 72 / 8, y = (i % 2 ? 1 : -1) * (22 + 4 * Math.sin(Math.PI * i / 8)); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
    g.beginPath(); g.moveTo(44, -36); g.quadraticCurveTo(54, -20, 58, -4); g.stroke(); // the stick
  } },
  // a hornpipe of buffalo horn: a curved horn opening at the bell, a slender pipe at the narrow end
  pepa: { w: 120, draw(g) {
    g.beginPath(); g.moveTo(-14, -6); g.bezierCurveTo(6, -10, 28, -22, 44, -26); g.moveTo(-14, 0); g.bezierCurveTo(10, -1, 34, -6, 48, -2); g.stroke();
    g.beginPath(); g.ellipse(46, -14, 4.5, 12.5, -0.18, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.roundRect(-58, -6, 44, 6, 3); g.stroke();
    g.save(); g.globalAlpha *= 0.6; g.beginPath(); g.moveTo(-36, -6); g.lineTo(-36, 0); g.stroke(); g.restore();
  } },
  // bamboo, one string, bowed: the rod with its nodes, the single string held off it, the bow across
  bena: { w: 150, draw(g) {
    g.beginPath(); g.roundRect(-72, 5, 144, 8, 4); g.stroke();
    g.save(); g.globalAlpha *= 0.6; g.beginPath(); for (const x of [-30, 22]) { g.moveTo(x, 4); g.lineTo(x, 13); } g.stroke(); g.restore();
    g.beginPath(); g.moveTo(-64, 5); g.lineTo(-64, -9); g.moveTo(64, 5); g.lineTo(64, -9); g.stroke();
    g.save(); g.lineWidth *= 0.7; g.beginPath(); g.moveTo(-64, -9); g.lineTo(64, -9); g.stroke(); g.restore(); // the one string
    g.beginPath(); g.moveTo(4, -34); g.quadraticCurveTo(34, -24, 48, 20); g.stroke(); // the bow, laid across the string
    g.save(); g.globalAlpha *= 0.6; g.lineWidth *= 0.6; g.beginPath(); g.moveTo(4, -34); g.lineTo(48, 20); g.stroke(); g.restore();
  } },
};

export async function create({ canvas, THREE, reduced }) {
  try { await Promise.all([400, 600].map(async (wt) => { const f = new FontFace('SSC Inter', `url(${new URL(`../newsreel-desk/fonts/inter-latin-${wt}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(wt) }); await f.load(); document.fonts.add(f); })); } catch (e) { /* system sans */ }
  const rnd = prng(5062027);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(1);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pic = document.createElement('canvas'); pic.width = 1280; pic.height = 720;
  const g = pic.getContext('2d');
  const texture = new THREE.CanvasTexture(pic); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter;
  const geo = new THREE.PlaneGeometry(2, 2), mat = new THREE.MeshBasicMaterial({ map: texture, depthTest: false, depthWrite: false });
  scene.add(new THREE.Mesh(geo, mat));

  // ---- seeded once: grounds, glow sprites, the people, the roots, the flow in the rivers ----
  const ground = {};
  for (const [k, w, h] of [['land', 1280, 720], ['port', 720, 1280]]) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d');
    const lg = q.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, '#0b1420'); lg.addColorStop(0.55, '#12263a'); lg.addColorStop(1, '#0d1a28');
    q.fillStyle = lg; q.fillRect(0, 0, w, h);
    const rg = q.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.2, w / 2, h * 0.45, Math.max(w, h) * 0.75);
    rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(3,6,12,0.55)'); q.fillStyle = rg; q.fillRect(0, 0, w, h);
    const id = q.getImageData(0, 0, w, h), d = id.data; const nr = prng(77 + w);
    for (let i = 0; i < d.length; i += 4) { const n = (nr() - 0.5) * 5; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    q.putImageData(id, 0, 0); ground[k] = c;
  }
  const sprite = (hex) => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); const [r, gg, b] = rgb(hex);
    const gr = q.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.07, `rgba(${Math.min(255, r + 40)},${Math.min(255, gg + 40)},${Math.min(255, b + 40)},1)`);
    gr.addColorStop(0.16, `rgba(${r},${gg},${b},0.55)`); gr.addColorStop(0.4, `rgba(${r},${gg},${b},0.14)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    q.fillStyle = gr; q.fillRect(0, 0, 128, 128); return c; };
  const SPR = { amber: sprite(AMBER), paper: sprite(PAPER), second: sprite(SECOND), bands: BANDS.map((b) => sprite(b.col)) };
  const glow = (spr, x, y, r, a) => { if (a <= 0.002) return; g.globalAlpha = clamp(a, 0, 1.5) > 1 ? 1 : a; g.drawImage(spr, x - r, y - r, r * 2, r * 2); };

  const N = 12; // the circle: everyone, faculty included
  const people = []; for (let i = 0; i < N; i++) people.push({ a0: rnd() * Math.PI * 2, d0: 0.75 + rnd() * 0.5, delay: rnd() * 0.9, ph: rnd() * 6.28, faculty: i % 3 === 1, jit: (rnd() - 0.5) * 0.12 });
  // roots: from points along the foot of the circle, curving down and out, each with a branch; in units of the ring's radius
  const roots = [];
  const grow = (x, y, ang, n, step, wob) => { const pts = [[x, y]]; let a = ang; const ph = rnd() * 6.28;
    for (let s = 1; s <= n; s++) { a += Math.sin(s * 0.9 + ph) * wob + (Math.PI / 2 - a) * 0.08; x += Math.cos(a) * step; y += Math.sin(a) * step; pts.push([x, y]); } return pts; };
  for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, a0 = Math.PI / 2 - u * 0.62, sx = Math.cos(a0), sy = Math.sin(a0);
    const main = grow(sx, sy, Math.PI / 2 - u * 1.05, 14, 0.042 + rnd() * 0.012, 0.16);
    const at = 4 + Math.floor(rnd() * 5), side = rnd() < 0.5 ? -1 : 1;
    const br = grow(main[at][0], main[at][1], Math.PI / 2 - u * 1.05 + side * (0.55 + rnd() * 0.3), 6, 0.034, 0.2);
    roots.push({ pts: main, len: 0.7 + rnd() * 0.3, delay: rnd() * 0.6, w: 1.0 + rnd() * 0.7, from: at / 14 });
    roots.push({ pts: br, len: 1, delay: 0, w: 0.7, from: at / 14, branchOf: roots.length - 1 }); }
  const flow = BANDS.map(() => { const a = []; for (let i = 0; i < 22; i++) a.push({ o: rnd(), sp: 0.6 + rnd() * 0.7, s: 0.6 + rnd() * 0.8 }); return a; });

  // ---- words ----
  const font = (px, wt) => `${wt} ${px}px ${FONT}`;
  const wrap = (text, px, wt, maxW) => { g.font = font(px, wt); const out = []; let cur = '';
    for (const w of text.split(' ')) { const tryS = cur ? cur + ' ' + w : w; if (cur && g.measureText(tryS).width > maxW) { out.push(cur); cur = w; } else cur = tryS; }
    if (cur) out.push(cur); return out; };
  const text = (s, x, y, px, wt, col, a, align = 'left') => { if (a <= 0.003) return; g.globalAlpha = a; g.font = font(px, wt); g.textAlign = align; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(4,8,16,0.9)'; g.shadowBlur = px * 0.45; g.fillStyle = col; g.fillText(s, x, y); g.shadowBlur = 0; };

  // the rivers' line at x for band i (all share one phase, so they run parallel)
  const riverY = (L, i, x, t) => L.slot0 + i * L.slot + L.river + 5 * Math.sin(x * 0.0055 + 0.8) + 3 * Math.sin(x * 0.016 - t * 0.7);

  function render(time, w, h) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false); renderer.setViewport(0, 0, w, h);
    let t = clamp(time, 0, meta.seconds); if (reduced) t = t < 10 ? 8.6 : meta.seconds;
    const port = h > w, key = port ? 'port' : 'land', L = LAY[key];
    if (pic.width !== L.W || pic.height !== L.H) { pic.width = L.W; pic.height = L.H; texture.dispose(); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(ground[key], 0, 0);

    // ================= part 1: the tradition lab =================
    const [cx, cy, R] = L.ring, outK = s5((t - T.out[0]) / (T.out[1] - T.out[0]));
    const HX0 = 46; // where each band's light sets out from, at the left edge
    if (t < T.band0 + 3 * T.bandStep + 0.8) {
      const breathe = 1 + 0.015 * Math.sin(t * 1.1);
      // roots, first (behind the lights): from the foot of the circle, down into the ground
      const rootK = (t - T.roots[0]) / (T.roots[1] - T.roots[0]);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
      const rootsOut = 1 - sstep((t - 9.3) / 0.6);
      for (const r of roots) { const parent = r.branchOf != null ? roots[r.branchOf] : r;
        let k = s5((rootK - parent.delay * 0.35) / 0.65) * parent.len; if (r.branchOf != null) k = clamp((k - r.from) / (1 - r.from)) * 0.9; if (k <= 0) continue;
        const n = Math.max(2, Math.round(k * (r.pts.length - 1)) + 1), y0 = parent.pts[0][1], f = L.rootDepth / (0.66 * R), P = (s) => [cx + r.pts[s][0] * R, cy + R * (y0 + (r.pts[s][1] - y0) * f)];
        for (let s = 1; s < n; s++) { const u = s / (r.pts.length - 1), a = P(s - 1), b = P(s);
          for (const [lw, al] of [[6, 0.05], [r.w * 1.7 * (1 - u * 0.75), 0.5]]) { g.globalAlpha = al * (1 - u * 0.65) * rootsOut; g.strokeStyle = '#b9d9a8'; g.lineWidth = lw;
            g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } } }
      // the circle's faint ring of trodden ground
      const ringA = sstep((t - 2.0) / 1.2) * (1 - sstep((t - 9.4) / 0.6));
      g.globalAlpha = 0.16 * ringA; g.strokeStyle = SECOND; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R * breathe, 0, Math.PI * 2); g.stroke();
      // the keeper's teaching: slow amber rings going out from the middle
      for (const t0 of T.teach) { const k = (t - t0) / 1.6; if (k < 0 || k > 1) continue;
        g.globalAlpha = 0.75 * Math.sin(Math.PI * k) * (1 - outK); g.strokeStyle = AMBER; g.lineWidth = 3 - 1.6 * k;
        g.beginPath(); g.arc(cx, cy, lerp(18, R * 1.06, sstep(k)), 0, Math.PI * 2); g.stroke(); }
      // the people: drift in from all sides, gather into the circle, answer in turn; then stream to the bands
      for (let i = 0; i < N; i++) { const p = people[i], ang = -Math.PI / 2 + i * Math.PI * 2 / N + p.jit;
        const gk = s5((t - T.gather[0] - p.delay) / (T.gather[1] - T.gather[0] - 0.9));
        const far = R * (1.7 + 0.9 * p.d0);
        const sx = clamp(cx + Math.cos(p.a0) * far * (port ? 1 : 1.5), 30, L.W - 30), sy = clamp(cy + Math.sin(p.a0) * far, L.H * 0.1, L.H * 0.7);
        const rx = cx + Math.cos(ang) * R * breathe + Math.sin(t * 0.8 + p.ph) * 3, ry = cy + Math.sin(ang) * R * breathe + Math.cos(t * 0.7 + p.ph) * 3;
        let x = lerp(sx, rx, gk), y = lerp(sy, ry, gk);
        // to the bands: the circle opens and each light runs off to the left edge at its band's height
        // to the bands: the circle opens and the lights gather at the left edge in four groups, one per band
        const b = i % 4, j = Math.floor(i / 4), ok = s5((t - T.out[0] - (i / N) * 0.35) / 1.0);
        const tx = HX0 + 26 + j * 24 + Math.sin(t * 1.3 + p.ph) * 2, ty = riverY(L, b, tx, t) + (j - 1) * 4;
        x = lerp(x, tx, ok); y = lerp(y, ty, ok);
        // the answer: when the teaching has reached it, each light sends a small pulse back to the middle
        const ansT = T.answer[0] + i * (T.answer[1] - T.answer[0] - 0.7) / N, ak = (t - ansT) / 0.7;
        let lift = 0;
        for (const t0 of T.teach) { const k = (t - t0 - 1.45) / 0.5; if (k > -1 && k < 1) lift = Math.max(lift, 1 - Math.abs(k)); }
        if (ak > 0 && ak < 1) { const q = sstep(ak), px = lerp(x, cx, q), py = lerp(y, cy, q);
          g.globalAlpha = 0.45 * Math.sin(Math.PI * ak); g.strokeStyle = PAPER; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(px, py); g.stroke();
          glow(SPR.paper, px, py, 22 * L.scale, Math.sin(Math.PI * ak)); lift = Math.max(lift, Math.sin(Math.PI * ak)); }
        const fade = sstep((t - 0.2 - p.delay * 0.5) / 0.8) * (1 - sstep((t - T.band0 - b * T.bandStep - 0.25 - j * 0.12) / 0.45)) * (1 - 0.35 * ok);
        glow(p.faculty ? SPR.second : SPR.paper, x, y, (30 + 14 * lift) * L.scale, (0.72 + 0.35 * lift) * fade); }
      // the keeper: one amber light in the middle (it leads the first band once the circle opens)
      const kA = sstep((t - 0.4) / 1.0), pulse = 1 + 0.06 * Math.sin(t * 2.0);
      let teach = 0; for (const t0 of T.teach) { const k = (t - t0) / 0.5; if (k > 0 && k < 1) teach = Math.max(teach, Math.sin(Math.PI * k)); }
      const kx = lerp(cx, HX0, outK), ky = lerp(cy, riverY(L, 0, HX0, t), outK);
      glow(SPR.amber, kx, ky, lerp(66 + 24 * teach, 46, outK) * pulse * L.scale, kA * (1 - sstep((t - T.band0) / 0.12)));
      g.globalCompositeOperation = 'source-over';
      // words
      const Wd = L.words, al = port ? 'center' : 'left';
      const labA = win(t, T.lab[0], T.lab[1], 0.7, 0.45), subA = win(t, T.lab[0] + 0.6, T.lab[1], 0.7, 0.45);
      const rA = win(t, T.rootsWords[0], T.rootsWords[1], 0.7, 0.45), rsA = win(t, T.rootsWords[0] + 0.5, T.rootsWords[1], 0.7, 0.45);
      const lines = (s) => wrap(s, Wd.sub, 400, Wd.w);
      const drawBlock = (head, sub, a1, a2) => { const ls = lines(sub), dy = (1 - a1) * 10;
        text(head, Wd.x, Wd.y + dy, Wd.px, 600, PAPER, a1, al);
        ls.forEach((ln, j) => text(ln, Wd.x, Wd.y + Wd.px * 0.95 + j * Wd.sub * 1.32 + (1 - a2) * 8, Wd.sub, 400, SECOND, a2, al)); };
      drawBlock(W.lab, W.labSub, labA, subA);
      drawBlock(W.roots, W.rootsSub, rA, rsA);
    }

    // ================= part 2: four lead traditions =================
    const fourA = win(t, T.four[0], T.four[1], 0.6, 0.5);
    text(W.four, L.four[0], L.four[1] + (1 - fourA) * 10, L.four[2], 600, PAPER, fourA, 'center');
    const riversK = s5((t - T.rivers) / 1.4);
    for (let i = 0; i < 4; i++) { const B = BANDS[i], t0 = T.band0 + i * T.bandStep, k = (t - t0) / T.cross; if (k <= 0) continue;
      const hx = lerp(HX0, L.W + 80, s5(k) * 0.4 + clamp(k) * 0.6), y0 = L.slot0 + i * L.slot;
      // the band itself: a soft river of light, revealed up to the keeper's light
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
      const pts = []; for (let x = -20; x <= Math.min(hx, L.W + 20); x += 12) pts.push([x, riverY(L, i, x, t)]);
      if (pts.length > 1) { const shine = 1 + 0.35 * riversK;
        for (const [lw, a] of [[22, 0.07], [10, 0.16], [3.2, 0.75]]) { g.globalAlpha = a * shine; g.strokeStyle = B.col; g.lineWidth = lw * (port ? 1.1 : 1);
          g.beginPath(); pts.forEach((p, j) => (j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
        // the flow: small lights carried along to the right
        for (const f of flow[i]) { const x = ((f.o * (L.W + 80) + (t - t0) * 70 * f.sp) % (L.W + 80)) - 40; if (x > hx - 30) continue;
          glow(SPR.bands[i], x, riverY(L, i, x, t), 9 * f.s * L.scale, (0.45 + 0.3 * riversK) * sstep((hx - 30 - x) / 120)); } }
      // the keeper's light, leading
      if (k < 1.05) glow(SPR.amber, hx, riverY(L, i, hx, t), 46 * L.scale * (1 + 0.05 * Math.sin(t * 3)), (1 - sstep((k - 0.85) / 0.2)) * (i ? sstep(k / 0.08) : 1));
      g.globalCompositeOperation = 'source-over';
      // the name and the practice, written as the light passes them
      const ny = y0 + L.name[1], nameA = sstep((hx - L.name[0] - 40) / 140);
      g.font = font(L.name[2], 600); const nw = g.measureText(B.name).width;
      text(B.name, L.name[0], ny, L.name[2], 600, PAPER, nameA);
      if (B.practice) { const pA = sstep((hx - L.name[0] - nw - 80) / 140);
        text(B.practice, L.name[0] + nw + 16, ny + 2, port ? 30 : 28, 400, B.col, pA); }
      // the instruments: line drawings with their names, drawn in as the light passes
      if (B.inst.length) {
        const ipx = 26, gap = 12, sc = L.iscale, iy = y0 + L.instY;
        const items = B.inst.map(([id, lab]) => { g.font = font(ipx, 400); const lw = g.measureText(lab).width, iw = INST[id].w * sc; return { id, lab, iw, lw, w: port ? Math.max(iw, lw) : iw + gap + lw }; });
        const total = items.reduce((q, it) => q + it.w, 0), [x0, x1] = L.instX, n = items.length;
        const sep = n > 1 ? Math.min(port ? 64 : 72, (x1 - x0 - total) / (n - 1)) : 0;
        let x = port ? x0 : x1 - total - sep * (n - 1);
        for (const it of items) { const dx = port ? (it.w - it.iw) / 2 : 0, a = sstep((hx - x - 20) / 160) * (1 - 0.35 * riversK);
          if (a > 0.003) { g.save(); g.translate(x + dx + it.iw / 2, iy); g.scale(sc, sc);
            g.globalAlpha = a; g.strokeStyle = B.col; g.fillStyle = B.col; g.lineWidth = 2.0; g.lineCap = 'round'; g.lineJoin = 'round';
            g.shadowColor = rgba(B.col, 0.6); g.shadowBlur = 8; INST[it.id].draw(g); g.restore(); }
          if (port) text(it.lab, x + it.w / 2, iy + 54 * sc, ipx, 400, SECOND, a, 'center');
          else text(it.lab, x + it.iw + gap, iy + 1, ipx, 400, SECOND, a);
          x += it.w + sep; }
      }
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    texture.needsUpdate = true; renderer.render(scene, camera);
  }
  function dispose() { texture.dispose(); geo.dispose(); mat.dispose(); renderer.dispose(); }
  return { render, dispose };
}

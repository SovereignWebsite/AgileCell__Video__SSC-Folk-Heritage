// The kham, the sifung and the serja: a scene block for film 6, "Bagurumba". Silent.
// Each instrument is drawn alone, large, by a passing light, with its name and what it is (0 to 10.6 s): the kham, a
// long drum; the sifung, a long bamboo flute; the serja, a bowed string. Each then steps aside to its place, and the
// three stand together under "Geographical Indications, March 2024" (10.6 to 14 s, a hold).
// Nothing is played or heard: no player, no hands, no notation, no beat in the motion (the light moves at an even pace).
// Words only from film6/claims.md (claims 3 and 4: "March 2024", never a day). Amber is used once, for the date.
// The drawings are in ./instruments.js (the same footprint as ssc3-four's, refined), so the instruments match across films.
// A lab scene component (see ../../lab/harness.js): render(t) is a pure function of t; the only randomness is a seeded
// PRNG used once in create. Apache-2.0. By cl-1.productions.ssc (bg-three), for film 6.
import { INST } from './instruments.js';

const CARD = { url: 'https://sevensistersconservatoire.org/get-involved/preparations/#traditions', title: 'Road to May 2027: the traditions (Bodo cards)', publisher: 'Seven Sisters Conservatoire' };
export const meta = {
  id: 'bg-three',
  title: 'Kham, sifung, serja: the three instruments',
  beat: 'The kham, the sifung and the serja, each drawn alone and large by a passing light, with its name: a long drum (0 to 3.8 s; already begun at frame 0), a long bamboo flute (3.8 to 7.2 s), a bowed string (7.2 to 10.6 s); then the three together under "Geographical Indications, March 2024" (10.6 to 14 s). Silent.',
  seconds: 14,
  sources: [
    { claim: 'Claim 3: Bagurumba is played on the kham (long drum), sifung (long bamboo flute) and serja (bowed string) (film6/claims.md)', ...CARD },
    { claim: 'Claim 4: these are three of the Bodo instruments registered as Geographical Indications in March 2024 (GI Registry, application 972); "March 2024", not a day (film6/claims.md)', ...CARD },
    { claim: 'Drawing reference: kham, a long cylindrical drum of wood and skin; sifung, a long bamboo flute with five holes; serja, a bowed instrument of wood and skin, violin-like, with a round body and a scroll bent forward', url: 'https://en.wikipedia.org/wiki/Bagurumba', title: 'Bagurumba', publisher: 'Wikipedia' },
    { claim: 'Drawing reference: sifung, a side-blown bamboo flute, longer than usual, with five finger holes', url: 'https://en.wikipedia.org/wiki/Sifung', title: 'Sifung', publisher: 'Wikipedia' },
  ],
};

const FONT = '"SSC Inter", Inter, system-ui, sans-serif';
const PAPER = '#f3ead8', SECOND = '#c4cad8', AMBER = '#ffc857', BODO = '#8fc1e3'; // BODO: the Bodo band's colour in ssc3-four

// The words, exactly (film6/claims.md, claims 3 and 4).
const W = { gi: 'Geographical Indications', date: 'March 2024' };
// the three, in the order drawn (the order the film names them): id, its gloss, the sweep of the drawing light
// ('x' left to right, 'y' top down)
const THREE3 = [
  { id: 'kham', gloss: 'long drum', dir: 'x' },
  { id: 'sifung', gloss: 'long bamboo flute', dir: 'x' },
  { id: 'serja', gloss: 'bowed string', dir: 'y' },
];

// When (seconds): each instrument's window [in, drawn, settles], then the together hold.
const T = { hero: [[-0.4, 1.9, 3.0], [3.8, 5.8, 6.5], [7.2, 9.2, 9.9]], settle: 1.0, gi: [10.6, 11.6], end: 14 };

// Layouts in pixels; nothing in the top 8% or the bottom 26%. Each instrument is drawn in its own place, large (hs),
// alone in a pool of light, then settles smaller (s) as the next comes in.
// slot: x, y, scale settled, scale drawn (hero), labels x, labels y (name; the gloss below it), labels align
const LAY = {
  land: { W: 1280, H: 720,
    slot: { kham: { x: 250, y: 330, s: 2.5, hs: 3.05, lx: 250, ly: 452, al: 'center' },
            sifung: { x: 640, y: 330, s: 2.05, hs: 2.45, lx: 640, ly: 452, al: 'center' },
            serja: { x: 1030, y: 322, s: 2.4, hs: 2.8, lx: 1030, ly: 452, al: 'center' } },
    lab: [40, 28, 52, 32], pool: 300, gi: [640, 114, 46], date: [640, 170, 34], rule: 300 },
  port: { W: 720, H: 1280,
    slot: { kham: { x: 360, y: 330, s: 3.0, hs: 4.3, lx: 360, ly: 424, al: 'center' },
            sifung: { x: 360, y: 566, s: 3.6, hs: 3.95, lx: 360, ly: 620, al: 'center' },
            serja: { x: 262, y: 828, s: 2.4, hs: 2.7, lx: 410, ly: 806, al: 'left' } },
    lab: [42, 30, 54, 34], pool: 330, gi: [360, 164, 48], date: [360, 222, 36], rule: 210 },
};

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const s5 = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
function prng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };

export async function create({ canvas, THREE, reduced }) {
  try { await Promise.all([400, 600].map(async (wt) => { const f = new FontFace('SSC Inter', `url(${new URL(`../newsreel-desk/fonts/inter-latin-${wt}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(wt) }); await f.load(); document.fonts.add(f); })); } catch (e) { /* system sans */ }
  const rnd = prng(3032024);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(1);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pic = document.createElement('canvas'); pic.width = 1280; pic.height = 720;
  const g = pic.getContext('2d');
  const texture = new THREE.CanvasTexture(pic); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter;
  const geo = new THREE.PlaneGeometry(2, 2), mat = new THREE.MeshBasicMaterial({ map: texture, depthTest: false, depthWrite: false });
  scene.add(new THREE.Mesh(geo, mat));

  // ---- seeded once: grounds (ink navy, a vignette, a little grain), a glow sprite, a few drifting motes ----
  const ground = {};
  for (const [k, w, h] of [['land', 1280, 720], ['port', 720, 1280]]) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d');
    const lg = q.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, '#0b1420'); lg.addColorStop(0.5, '#12263a'); lg.addColorStop(1, '#0d1a28');
    q.fillStyle = lg; q.fillRect(0, 0, w, h);
    const rg = q.createRadialGradient(w / 2, h * 0.4, Math.min(w, h) * 0.18, w / 2, h * 0.4, Math.max(w, h) * 0.75);
    rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(3,6,12,0.6)'); q.fillStyle = rg; q.fillRect(0, 0, w, h);
    const id = q.getImageData(0, 0, w, h), d = id.data; const nr = prng(91 + w);
    for (let i = 0; i < d.length; i += 4) { const n = (nr() - 0.5) * 5; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    q.putImageData(id, 0, 0); ground[k] = c;
  }
  const sprite = (hex) => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); const [r, gg, b] = rgb(hex);
    const gr = q.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.07, `rgba(${Math.min(255, r + 40)},${Math.min(255, gg + 40)},${Math.min(255, b + 40)},1)`);
    gr.addColorStop(0.16, `rgba(${r},${gg},${b},0.55)`); gr.addColorStop(0.4, `rgba(${r},${gg},${b},0.14)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    q.fillStyle = gr; q.fillRect(0, 0, 128, 128); return c; };
  const SPR = { bodo: sprite(BODO), paper: sprite(PAPER) };
  const glow = (spr, x, y, r, a) => { if (a <= 0.002) return; g.globalAlpha = clamp(a); g.drawImage(spr, x - r, y - r, r * 2, r * 2); };
  const motes = Array.from({ length: 46 }, () => ({ x: rnd(), y: rnd(), r: 0.8 + rnd() * 1.4, sp: 4 + rnd() * 9, ph: rnd() * 6.28, a: 0.12 + rnd() * 0.22 }));

  const font = (px, wt) => `${wt} ${px}px ${FONT}`;
  const text = (s, x, y, px, wt, col, a, align = 'center') => { if (a <= 0.003) return; g.globalAlpha = clamp(a); g.font = font(px, wt); g.textAlign = align; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(4,8,16,0.9)'; g.shadowBlur = px * 0.45; g.fillStyle = col; g.fillText(s, x, y); g.shadowBlur = 0; };

  // one instrument at (x, y, scale), revealed to k (0..1) along its sweep, with the drawing light at the edge
  function drawInst(it, x, y, sc, k, a, lightA) {
    const I = INST[it.id], hw = I.w / 2 + 8, y0 = I.y0 - 6, y1 = I.y1 + 6;
    if (k <= 0 || a <= 0.003) return;
    g.save(); g.translate(x, y); g.scale(sc, sc);
    g.beginPath();
    if (it.dir === 'x') g.rect(-hw, y0, (hw * 2) * k, y1 - y0); else g.rect(-hw, y0, hw * 2, (y1 - y0) * k);
    g.clip();
    g.globalAlpha = a; g.strokeStyle = BODO; g.fillStyle = BODO; g.lineCap = 'round'; g.lineJoin = 'round';
    g.shadowColor = rgba(BODO, 0.55); g.shadowBlur = 10;
    g.lineWidth = 2.6 / sc + 0.55; I.draw(g);
    g.restore();
    if (lightA > 0.003 && k < 1) { // the drawing light, travelling at an even pace along the sweep
      g.globalCompositeOperation = 'lighter';
      if (it.dir === 'x') { const ex = x + (-hw + hw * 2 * k) * sc; glow(SPR.bodo, ex, y, 70, 0.9 * lightA); glow(SPR.paper, ex, y, 26, 0.7 * lightA); }
      else { const ey = y + (y0 + (y1 - y0) * k) * sc; glow(SPR.bodo, x, ey, 70, 0.9 * lightA); glow(SPR.paper, x - 8, ey, 26, 0.7 * lightA); }
      g.globalCompositeOperation = 'source-over';
    }
  }

  function render(time, w, h) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false); renderer.setViewport(0, 0, w, h);
    let t = clamp(time, 0, meta.seconds); if (reduced) t = meta.seconds;
    const port = h > w, key = port ? 'port' : 'land', L = LAY[key];
    if (pic.width !== L.W || pic.height !== L.H) { pic.width = L.W; pic.height = L.H; texture.dispose(); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(ground[key], 0, 0);

    // slow motes in the air, drifting upward at an even pace
    g.globalCompositeOperation = 'lighter';
    for (const m of motes) { const yy = ((m.y * L.H - t * m.sp) % L.H + L.H) % L.H, xx = m.x * L.W + Math.sin(t * 0.3 + m.ph) * 8;
      if (yy < L.H * 0.08 || yy > L.H * 0.74) continue; g.globalAlpha = m.a; g.fillStyle = SECOND; g.beginPath(); g.arc(xx, yy, m.r, 0, Math.PI * 2); g.fill(); }
    g.globalCompositeOperation = 'source-over';

    // a soft pool of light behind whichever instrument is being drawn
    THREE3.forEach((it, i) => { const [a0, , b0] = T.hero[i], S = L.slot[it.id];
      const pool = Math.min(sstep((t - a0) / 0.6), 1 - sstep((t - b0) / T.settle)); if (pool <= 0.003) return;
      const r = L.pool, rg = g.createRadialGradient(S.x, S.y, 0, S.x, S.y, r);
      rg.addColorStop(0, rgba(BODO, 0.12)); rg.addColorStop(1, rgba(BODO, 0)); g.globalAlpha = pool; g.fillStyle = rg; g.fillRect(S.x - r, S.y - r, r * 2, r * 2); });

    const giK = sstep((t - T.gi[0]) / (T.gi[1] - T.gi[0]));
    THREE3.forEach((it, i) => {
      const [a0, done, out] = T.hero[i], S = L.slot[it.id];
      if (t < a0) return;
      const drawK = (t - a0) / (done - a0), mv = s5((t - out) / T.settle);
      const sc = lerp(S.hs, S.s, mv);
      drawInst(it, S.x, S.y, sc, clamp(drawK), 1 - 0.12 * giK, 1 - sstep((drawK - 0.9) / 0.1));
      // its name and what it is: large while it is drawn, then settled
      const nameA = sstep((drawK - 0.3) / 0.4), glossA = sstep((drawK - 0.55) / 0.4);
      const npx = Math.round(lerp(L.lab[2], L.lab[0], mv)), gpx = Math.round(lerp(L.lab[3], L.lab[1], mv));
      if (S.al === 'left') { text(it.id, S.lx, S.ly + (1 - nameA) * 10, npx, 600, PAPER, nameA, 'left'); text(it.gloss, S.lx, S.ly + npx * 1.1 + (1 - glossA) * 8, gpx, 400, SECOND, glossA, 'left'); }
      else { const ny = S.ly; text(it.id, S.lx, ny + (1 - nameA) * 10, npx, 600, PAPER, nameA); text(it.gloss, S.lx, ny + npx * 1.0 + (1 - glossA) * 8, gpx, 400, SECOND, glossA); }
    });

    // together: "Geographical Indications, March 2024"
    text(W.gi, L.gi[0], L.gi[1] + (1 - giK) * 10, L.gi[2], 600, PAPER, giK);
    const dK = sstep((t - T.gi[0] - 0.5) / 0.8);
    text(W.date, L.date[0], L.date[1] + (1 - dK) * 8, L.date[2], 600, AMBER, dK);
    // a fine line of Bodo blue joining the three beneath the date, drawn out from the middle
    if (dK > 0.003) { const half = L.rule * s5(dK), yy = L.date[1] + L.date[2] * 0.95;
      g.globalAlpha = 0.5 * dK; g.strokeStyle = BODO; g.lineWidth = 1.5; g.beginPath(); g.moveTo(L.date[0] - half, yy); g.lineTo(L.date[0] + half, yy); g.stroke(); }

    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    texture.needsUpdate = true; renderer.render(scene, camera);
  }
  function dispose() { texture.dispose(); geo.dispose(); mat.dispose(); renderer.dispose(); }
  return { render, dispose };
}

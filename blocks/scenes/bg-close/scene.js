// Help us shape it, and the credits: the close of film 6, "Bagurumba". Silent.
// 0 to 7.5 s: threads of the film's spring colours come in from the edges of the frame, from many directions, and
// gather into one calm line, where one amber light rests (the only amber): "Help us shape it",
// sevensistersconservatoire.org/get-involved, "Subject to suitable sponsorship." Nothing implies anyone has agreed: the
// threads arrive and join, an open invitation, not a signed list. 7.5 to 13 s: the line settles low and the credits
// come up and hold, with "Subject to suitable sponsorship." still on screen.
// Words only from film6/claims.md (claims 12, 14, 15) and film6/v0.1/scenes.json's credits lines.
// A lab scene component (see ../../lab/harness.js): render(t) is a pure function of t; the only randomness is a seeded
// PRNG used once in create. Apache-2.0. By cl-1.productions.ssc (bg-close), for film 6.
const VISION = { url: 'https://sevensistersconservatoire.org/get-involved/preparations/#vision', title: 'Road to May 2027: Our 2027 vision', publisher: 'Seven Sisters Conservatoire' };
export const meta = {
  id: 'bg-close',
  title: 'Help us shape it, and the credits (film 6)',
  beat: 'Threads of spring colour come in from every side and gather into one calm line round an amber light: "Help us shape it", sevensistersconservatoire.org/get-involved, "Subject to suitable sponsorship." (0 to 7.5 s); the line settles low and the credits come up and hold (7.5 to 13 s).',
  seconds: 13,
  sources: [
    { claim: 'Claim 12: the tribute is being shaped with Bodo cultural bodies ("Help us shape ..."); the film must not imply they have agreed (film6/claims.md)', ...VISION },
    { claim: 'Claim 14: Subject to suitable sponsorship (film6/claims.md)', ...VISION },
    { claim: 'Claim 15: sevensistersconservatoire.org/get-involved (film6/claims.md)', url: 'https://sevensistersconservatoire.org/get-involved/', title: 'Get involved', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Credits lines, as in film6/v0.1/scenes.json (scene "credits")', url: 'https://sevensistersconservatoire.org/get-involved/preparations/#traditions', title: 'Road to May 2027: the traditions (Bodo cards)', publisher: 'Seven Sisters Conservatoire' },
  ],
};

const FONT = '"SSC Inter", Inter, system-ui, sans-serif';
const PAPER = '#f3ead8', SECOND = '#c4cad8', DIM = '#a9b2c4', AMBER = '#ffc857';
const COLS = ['#8fc1e3', '#b9d9a8', '#e0a593', '#b9bde8', '#7fc4b8']; // as bg-dance; none amber

// The words, exactly.
const W = {
  ask: 'Help us shape it', addr: 'sevensistersconservatoire.org/get-involved', addrP: ['sevensistersconservatoire.org', '/get-involved'],
  spons: 'Subject to suitable sponsorship.',
  credits: ['Sources: sevensistersconservatoire.org (traditions and 2027 vision); Wikipedia.', 'Ostad Kamini Kumar Narzary drawn as a name card: no portrait.', 'No music. Voice made by AI.', 'Made by AI agents, approved by people'],
};

// When (seconds). Film spans: join [0, 7.5], credits [7.5, 13].
const T = { threads: [0.0, 3.4], ask: [0.9, 7.6], addr: [1.9, 7.6], spons: [2.7, 13.5], settle: [7.3, 8.6], cred: 7.9, end: 13 };

// Layouts in pixels; words out of the top 8% and the bottom 26%.
// knot: where the threads meet [x, y]; line: the calm line [x0, x1, y] (join) and [y] (credits)
const LAY = {
  land: { W: 1280, H: 720, ask: [640, 150, 66], knot: [640, 262], half: 420, addr: [[640, 346]], addrPx: 38, spons: [640, 410, 30],
    credY: 118, credPx: 28, credW: 1080, credGap: 1.55, lineCred: 452, sponsCred: [640, 500, 28], addrCred: [640, 396, 28] },
  port: { W: 720, H: 1280, ask: [360, 260, 66], knot: [360, 400], half: 300, addr: [[360, 500], [360, 546]], addrPx: 38, spons: [360, 630, 32],
    credY: 200, credPx: 30, credW: 620, credGap: 1.4, lineCred: 624, sponsCred: [360, 690, 30], addrCred: [360, 554, 30] },
};

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const s5 = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
const win = (t, a, b, fi = 0.7, fo = 0.5) => Math.min(sstep((t - a) / fi), 1 - sstep((t - (b - fo)) / fo));
function prng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

export async function create({ canvas, THREE, reduced }) {
  try { await Promise.all([400, 600].map(async (wt) => { const f = new FontFace('SSC Inter', `url(${new URL(`../newsreel-desk/fonts/inter-latin-${wt}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(wt) }); await f.load(); document.fonts.add(f); })); } catch (e) { /* system sans */ }
  const rnd = prng(15062027);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(1);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pic = document.createElement('canvas'); pic.width = 1280; pic.height = 720;
  const g = pic.getContext('2d');
  const texture = new THREE.CanvasTexture(pic); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter;
  const geo = new THREE.PlaneGeometry(2, 2), mat = new THREE.MeshBasicMaterial({ map: texture, depthTest: false, depthWrite: false });
  scene.add(new THREE.Mesh(geo, mat));

  const ground = {};
  for (const [k, w, h] of [['land', 1280, 720], ['port', 720, 1280]]) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d');
    const lg = q.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, '#0b1420'); lg.addColorStop(0.55, '#12263a'); lg.addColorStop(1, '#0d1a28');
    q.fillStyle = lg; q.fillRect(0, 0, w, h);
    const rg = q.createRadialGradient(w / 2, h * 0.4, Math.min(w, h) * 0.2, w / 2, h * 0.4, Math.max(w, h) * 0.75);
    rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(3,6,12,0.55)'); q.fillStyle = rg; q.fillRect(0, 0, w, h);
    const id = q.getImageData(0, 0, w, h), d = id.data; const nr = prng(29 + w);
    for (let i = 0; i < d.length; i += 4) { const n = (nr() - 0.5) * 5; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    q.putImageData(id, 0, 0); ground[k] = c;
  }
  const sprite = (hex) => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); const [r, gg, b] = rgb(hex);
    const gr = q.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.07, `rgba(${Math.min(255, r + 40)},${Math.min(255, gg + 40)},${Math.min(255, b + 40)},1)`);
    gr.addColorStop(0.16, `rgba(${r},${gg},${b},0.55)`); gr.addColorStop(0.4, `rgba(${r},${gg},${b},0.14)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    q.fillStyle = gr; q.fillRect(0, 0, 128, 128); return c; };
  const SPR = { amber: sprite(AMBER), cols: COLS.map(sprite) };
  const glow = (spr, x, y, r, a) => { if (a <= 0.002) return; g.globalAlpha = clamp(a); g.drawImage(spr, x - r, y - r, r * 2, r * 2); };

  // the threads: each sets out from a point on the frame's edge (angle round the knot), curves in, and then runs
  // along the calm line to its own place on it. Seeded once.
  const NT = 14, threads = [];
  for (let i = 0; i < NT; i++) { const ang = (i / NT) * Math.PI * 2 + (rnd() - 0.5) * 0.35;
    threads.push({ ang, col: i % COLS.length, delay: rnd() * 1.2, bend: (rnd() - 0.5) * 0.9, end: (rnd() - 0.5) * 2, w: 1.2 + rnd() * 0.8, ph: rnd() * 6.28 }); }

  const font = (px, wt) => `${wt} ${px}px ${FONT}`;
  const wrap = (s, px, wt, maxW) => { g.font = font(px, wt); const out = []; let cur = '';
    for (const w of s.split(' ')) { const tryS = cur ? cur + ' ' + w : w; if (cur && g.measureText(tryS).width > maxW) { out.push(cur); cur = w; } else cur = tryS; }
    if (cur) out.push(cur); return out; };
  const text = (s, x, y, px, wt, col, a, align = 'center') => { if (a <= 0.003) return; g.globalAlpha = clamp(a); g.font = font(px, wt); g.textAlign = align; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(4,8,16,0.9)'; g.shadowBlur = px * 0.45; g.fillStyle = col; g.fillText(s, x, y); g.shadowBlur = 0; };

  function render(time, w, h) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false); renderer.setViewport(0, 0, w, h);
    let t = clamp(time, 0, meta.seconds); if (reduced) t = t < 7.5 ? 6 : meta.seconds;
    const port = h > w, key = port ? 'port' : 'land', L = LAY[key];
    if (pic.width !== L.W || pic.height !== L.H) { pic.width = L.W; pic.height = L.H; texture.dispose(); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(ground[key], 0, 0);

    const settle = s5((t - T.settle[0]) / (T.settle[1] - T.settle[0]));
    const kx = L.knot[0], ky = lerp(L.knot[1], L.lineCred, settle), half = L.half * lerp(1, port ? 0.95 : 1.1, settle);
    const reachR = Math.hypot(L.W, L.H) * 0.62;

    // ---- the threads ----
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const th of threads) {
      const k = s5((t - T.threads[0] - th.delay) / (T.threads[1] - th.delay)); if (k <= 0) continue;
      // start on the edge, a control point bent sideways, the arrival at the knot, then along the line to its place
      const sx = kx + Math.cos(th.ang) * reachR, sy = clamp(ky + Math.sin(th.ang) * reachR * (port ? 0.9 : 0.75), L.H * 0.02, L.H * 0.72);
      const cxp = lerp(sx, kx, 0.55) + Math.sin(th.ang) * th.bend * 220, cyp = lerp(sy, ky, 0.55) - Math.cos(th.ang) * th.bend * 220;
      const ex = kx + th.end * half, ey = ky + Math.sin(t * 0.6 + th.ph) * 2.5;
      const P = (u) => { if (u < 0.75) { const v = u / 0.75; return [lerp(lerp(sx, cxp, v), lerp(cxp, kx, v), v), lerp(lerp(sy, cyp, v), lerp(cyp, ky, v), v)]; }
        const v = s5((u - 0.75) / 0.25); return [lerp(kx, ex, v), lerp(ky, ey, v)]; };
      // the thread's own tail fades, so it reads as a moving thread, not a wire
      const N = 60, head = k, tail = clamp(k * 1.25 - 0.5, 0, 0.75);
      let prev = P(tail);
      for (let s = 1; s <= N; s++) { const u = lerp(tail, head, s / N), p = P(u), f = s / N;
        g.globalAlpha = (0.12 + 0.6 * f) * (1 - 0.35 * settle); g.strokeStyle = COLS[th.col]; g.lineWidth = th.w;
        g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(p[0], p[1]); g.stroke(); prev = p; }
      // a small light at the head: travelling, then resting on the line where the thread has joined it
      glow(SPR.cols[th.col], prev[0], prev[1], k < 1 ? 14 : 10, k < 1 ? 0.8 : 0.45 + 0.1 * Math.sin(t * 0.9 + th.ph));
    }
    // the calm line itself, brightening as the threads arrive
    const lineA = sstep((t - 2.2) / 1.4);
    if (lineA > 0.003) { const lg = g.createLinearGradient(kx - half, 0, kx + half, 0); lg.addColorStop(0, 'rgba(196,202,216,0)'); lg.addColorStop(0.5, 'rgba(243,234,216,0.75)'); lg.addColorStop(1, 'rgba(196,202,216,0)');
      g.globalAlpha = lineA; g.strokeStyle = lg; g.lineWidth = 1.6; g.beginPath(); g.moveTo(kx - half, ky); g.lineTo(kx + half, ky); g.stroke(); }
    // the one amber light, where the threads meet
    glow(SPR.amber, kx, ky, 44 * (1 + 0.04 * Math.sin(t * 1.1)), sstep((t - 2.0) / 1.2));
    g.globalCompositeOperation = 'source-over';

    // ---- the ask ----
    const out = 1 - sstep((t - T.settle[0]) / 0.6);
    const aA = sstep((t - T.ask[0]) / 0.8) * out, dA = sstep((t - T.addr[0]) / 0.8) * out;
    text(W.ask, L.ask[0], L.ask[1] + (1 - aA) * 10, L.ask[2], 600, PAPER, aA);
    (port ? W.addrP : [W.addr]).forEach((s, i) => text(s, L.addr[i][0], L.addr[i][1] + (1 - dA) * 8, L.addrPx, 600, SECOND, dA));
    // "Subject to suitable sponsorship." stays on screen to the end, moving down with the line
    const sA = sstep((t - T.spons[0]) / 0.8), sp = [lerp(L.spons[0], L.sponsCred[0], settle), lerp(L.spons[1], L.sponsCred[1], settle), lerp(L.spons[2], L.sponsCred[2], settle)];
    text(W.spons, sp[0], sp[1], sp[2], 400, PAPER, sA);

    // ---- the credits ----
    let y = L.credY;
    W.credits.forEach((c, i) => { const ls = wrap(c, L.credPx, 400, L.credW), a = sstep((t - T.cred - i * 0.35) / 0.8);
      ls.forEach((ln) => { text(ln, L.W / 2, y + (1 - a) * 8, L.credPx, 400, i === 0 ? SECOND : PAPER, a); y += L.credPx * 1.32; });
      y += L.credPx * (L.credGap - 1.32 + 0.5); });
    const acA = sstep((t - T.cred - 1.6) / 0.8);
    text(W.addr, L.addrCred[0], L.addrCred[1], L.addrCred[2], 600, SECOND, acA);

    g.globalAlpha = 1; texture.needsUpdate = true; renderer.render(scene, camera);
  }
  function dispose() { texture.dispose(); geo.dispose(); mat.dispose(); renderer.dispose(); }
  return { render, dispose };
}

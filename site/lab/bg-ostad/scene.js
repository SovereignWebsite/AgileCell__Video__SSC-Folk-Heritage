// A tribute to Ostad Kamini Kumar Narzary: a scene block for film 6, "Bagurumba". Calm, still and silent.
// A name card, never a portrait: nothing here is drawn from a photograph and there is no figure. He is present only as
// his name, his years and one steady amber light, the only amber in the scene.
// 0 to 6 s, the name card: a fine frame draws itself; his name, "1926 to 1998", "A pioneer of Bodo folk dance, from
// Kokrajhar district". 6 to 16.2 s, the villages to New Delhi: the card rises to a quiet header; the light moves among a
// few village lights in Kokrajhar district ("He taught Bodo dance and music in the villages"), then travels west to New
// Delhi ("He led Bagurumba troupes to the Republic Day celebrations in New Delhi"; no year: claim 9 is to confirm).
// 16.2 to 25 s, 1981: the Sangeet Natak Akademi Award, for Bodo tribal dance; the first Bodo recipient. 25 to 30.8 s,
// his centenary: a line from 1926 to November 2026, marked by the Bodoland Territorial Council (the occasion's name is
// to confirm and is left out).
// Words only from film6/claims.md (claims 6, 7, 8, 10, 11), name exactly "Ostad Kamini Kumar Narzary". No family member
// or private person; no tours abroad; nothing ritual.
// A lab scene component (see ../../lab/harness.js): render(t) is a pure function of t; the only randomness is a seeded
// PRNG used once in create. Apache-2.0. By cl-1.productions.ssc (bg-ostad), for film 6.
const CARD = { url: 'https://sevensistersconservatoire.org/get-involved/preparations/#traditions', title: 'Road to May 2027: the traditions (his card)', publisher: 'Seven Sisters Conservatoire' };
export const meta = {
  id: 'bg-ostad',
  title: 'Ostad Kamini Kumar Narzary: a tribute',
  beat: 'A name card, no portrait: his name and 1926 to 1998, from Kokrajhar district (0 to 6 s); one amber light among the villages, then west to New Delhi for the Republic Day celebrations, no year (6 to 16.2 s); 1981, the Sangeet Natak Akademi Award, the first Bodo recipient (16.2 to 25 s); a line from 1926 to his birth centenary, November 2026 (25 to 30.8 s). Calm and silent.',
  seconds: 30.8,
  sources: [
    { claim: 'Claim 6: Ostad Kamini Kumar Narzary (1926 to 1998), a pioneer of Bodo folk dance from Kokrajhar district; name exactly "Ostad Kamini Kumar Narzary" (film6/claims.md)', ...CARD },
    { claim: 'Claim 6, second source', url: 'https://en.wikipedia.org/wiki/Ostad_Kamini_Kumar_Narzary', title: 'Ostad Kamini Kumar Narzary', publisher: 'Wikipedia' },
    { claim: 'Claim 7: he taught Bodo dance and music in the villages (film6/claims.md)', ...CARD },
    { claim: 'Claim 8: he led Bagurumba troupes to the Republic Day celebrations in New Delhi; no year (claim 9 is to confirm) (film6/claims.md)', ...CARD },
    { claim: 'Claim 10: in 1981 he became the first Bodo recipient of the Sangeet Natak Akademi Award, India\'s national honour for music, dance and drama, for Bodo tribal dance (film6/claims.md)', ...CARD },
    { claim: 'Claim 11: the Bodoland Territorial Council marked his birth centenary in November 2026; the occasion\'s name is left out (film6/claims.md)', ...CARD },
  ],
};

const FONT = '"SSC Inter", Inter, system-ui, sans-serif';
const PAPER = '#f3ead8', SECOND = '#c4cad8', DIM = '#8e98ab', AMBER = '#ffc857', BODO = '#8fc1e3';

// The words, exactly (film6/claims.md).
const W = {
  name: 'Ostad Kamini Kumar Narzary', nameP: ['Ostad Kamini', 'Kumar Narzary'],
  years: '1926 to 1998',
  pioneer: 'A pioneer of Bodo folk dance, from Kokrajhar district', pioneerP: ['A pioneer of Bodo folk dance,', 'from Kokrajhar district'],
  kok: 'Kokrajhar district', delhi: 'New Delhi',
  taught: 'He taught Bodo dance and music in the villages',
  led: 'He led Bagurumba troupes to the Republic Day celebrations in New Delhi',
  year: '1981', award: 'Sangeet Natak Akademi Award, for Bodo tribal dance', awardP: ['Sangeet Natak Akademi Award,', 'for Bodo tribal dance'],
  first: 'The first Bodo recipient', honour: "India's national honour for music, dance and drama",
  born: '1926', cent: 'November 2026', centText: 'Birth centenary, marked by the Bodoland Territorial Council', centTextP: ['Birth centenary, marked by', 'the Bodoland Territorial Council'],
};

// When (seconds). Film spans: ostad [0, 6], villages [6, 16.2], award [16.2, 25], centenary [25, 30.8].
const T = { card: [0.2, 6.2], frame: [0.2, 2.4], rise: [5.7, 7.0], vill: [6.0, 7.3], visit: [6.9, 10.5], taught: [6.5, 11.3],
  travel: [10.9, 13.9], led: [11.6, 16.2], award: [16.2, 25.0], cent: [25.0, 30.8], end: 30.8 };

// Layouts in pixels; nothing in the top 8% or the bottom 26%.
const LAY = {
  land: { W: 1280, H: 720,
    card: { x: 640, y: 290, w: 940, h: 300 }, name: [640, 238, 62], years: [640, 314, 36], pion: [[640, 372]], pionPx: 30,
    head: [640, 86, 30], headYears: [640, 124, 24],
    vill: [1000, 318, 120, 64], delhi: [262, 262], kokLab: [1000, 408], delhiLab: [262, 318], labPx: 30,
    sent: [640, 476, 30, 1040],
    year: [640, 268, 150], award: [[640, 380]], awardPx: 36, first: [640, 432, 30], honour: [640, 478, 26],
    line: [170, 1110, 322], lab1: 382, lab2: 426, labTextPx: 28 },
  port: { W: 720, H: 1280,
    card: { x: 360, y: 500, w: 640, h: 520 }, name: [360, 404, 66], nameDy: 78, years: [360, 560, 38], pion: [[360, 640], [360, 682]], pionPx: 30,
    head: [360, 140, 32], headYears: [360, 182, 26],
    vill: [520, 560, 110, 80], delhi: [170, 420], kokLab: [520, 668], delhiLab: [170, 478], labPx: 30,
    sent: [360, 790, 32, 620],
    year: [360, 470, 170], award: [[360, 610], [360, 656]], awardPx: 36, first: [360, 720, 32], honour: [360, 772, 26],
    line: [96, 624, 560], lab1: 624, lab2: 670, labTextPx: 28 },
};

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const s5 = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
const win = (t, a, b, fi = 0.8, fo = 0.6) => Math.min(sstep((t - a) / fi), 1 - sstep((t - (b - fo)) / fo));
function prng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };
const bez = (p0, p1, p2, k) => [lerp(lerp(p0[0], p1[0], k), lerp(p1[0], p2[0], k), k), lerp(lerp(p0[1], p1[1], k), lerp(p1[1], p2[1], k), k)];

export async function create({ canvas, THREE, reduced }) {
  try { await Promise.all([400, 600].map(async (wt) => { const f = new FontFace('SSC Inter', `url(${new URL(`../newsreel-desk/fonts/inter-latin-${wt}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(wt) }); await f.load(); document.fonts.add(f); })); } catch (e) { /* system sans */ }
  const rnd = prng(19261998);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(1);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pic = document.createElement('canvas'); pic.width = 1280; pic.height = 720;
  const g = pic.getContext('2d');
  const texture = new THREE.CanvasTexture(pic); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter;
  const geo = new THREE.PlaneGeometry(2, 2), mat = new THREE.MeshBasicMaterial({ map: texture, depthTest: false, depthWrite: false });
  scene.add(new THREE.Mesh(geo, mat));

  // ---- seeded once: a quiet ground (deeper than the other blocks, for stillness), a glow sprite, the villages ----
  const ground = {};
  for (const [k, w, h] of [['land', 1280, 720], ['port', 720, 1280]]) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d');
    const lg = q.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, '#091019'); lg.addColorStop(0.5, '#0f2031'); lg.addColorStop(1, '#0a1520');
    q.fillStyle = lg; q.fillRect(0, 0, w, h);
    const rg = q.createRadialGradient(w / 2, h * 0.4, Math.min(w, h) * 0.15, w / 2, h * 0.4, Math.max(w, h) * 0.72);
    rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(2,4,9,0.62)'); q.fillStyle = rg; q.fillRect(0, 0, w, h);
    const id = q.getImageData(0, 0, w, h), d = id.data; const nr = prng(13 + w);
    for (let i = 0; i < d.length; i += 4) { const n = (nr() - 0.5) * 4; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    q.putImageData(id, 0, 0); ground[k] = c;
  }
  const sprite = (hex) => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); const [r, gg, b] = rgb(hex);
    const gr = q.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.07, `rgba(${Math.min(255, r + 40)},${Math.min(255, gg + 40)},${Math.min(255, b + 40)},1)`);
    gr.addColorStop(0.16, `rgba(${r},${gg},${b},0.55)`); gr.addColorStop(0.4, `rgba(${r},${gg},${b},0.14)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    q.fillStyle = gr; q.fillRect(0, 0, 128, 128); return c; };
  const SPR = { amber: sprite(AMBER), paper: sprite(PAPER) };
  const glow = (spr, x, y, r, a) => { if (a <= 0.002) return; g.globalAlpha = clamp(a); g.drawImage(spr, x - r, y - r, r * 2, r * 2); };
  // the villages: a loose cluster of small lights in an ellipse, seeded once (unit offsets), visited in turn
  const villages = []; for (let i = 0; i < 9; i++) { const a = i * 2.39996 + rnd() * 0.5, r = Math.sqrt((i + 0.6) / 9.6); villages.push({ u: Math.cos(a) * r, v: Math.sin(a) * r, ph: rnd() * 6.28, s: 0.8 + rnd() * 0.4 }); }
  const visitOrder = [0, 3, 6, 1, 4, 7, 2, 5, 8];

  const font = (px, wt) => `${wt} ${px}px ${FONT}`;
  const wrap = (s, px, wt, maxW) => { g.font = font(px, wt); const out = []; let cur = '';
    for (const w of s.split(' ')) { const tryS = cur ? cur + ' ' + w : w; if (cur && g.measureText(tryS).width > maxW) { out.push(cur); cur = w; } else cur = tryS; }
    if (cur) out.push(cur); return out; };
  const text = (s, x, y, px, wt, col, a, align = 'center') => { if (a <= 0.003) return; g.globalAlpha = clamp(a); g.font = font(px, wt); g.textAlign = align; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(4,8,16,0.9)'; g.shadowBlur = px * 0.4; g.fillStyle = col; g.fillText(s, x, y); g.shadowBlur = 0; };
  const para = (s, x, y, px, wt, col, a, maxW) => { const ls = wrap(s, px, wt, maxW), lh = px * 1.3, y0 = y - (ls.length - 1) * lh / 2; ls.forEach((ln, i) => text(ln, x, y0 + i * lh, px, wt, col, a)); };

  // the card's frame, drawn as one line round from the top centre (k 0..1), with small corner ticks
  function frame(C, k, a) {
    if (k <= 0 || a <= 0.003) return;
    const x0 = C.x - C.w / 2, y0 = C.y - C.h / 2, x1 = C.x + C.w / 2, y1 = C.y + C.h / 2, r = 6;
    const per = 2 * (C.w + C.h); let len = per * k / 2; // two halves go round from the top centre and meet at the bottom
    g.globalAlpha = 0.5 * a; g.strokeStyle = SECOND; g.lineWidth = 1.2; g.lineCap = 'round';
    for (const dir of [1, -1]) { g.beginPath(); g.moveTo(C.x, y0); let rem = len;
      const pts = dir > 0 ? [[x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [C.x, y1]] : [[x0 + r, y0], [x0, y0 + r], [x0, y1 - r], [x0 + r, y1], [C.x, y1]];
      let px = C.x, py = y0;
      for (const [qx, qy] of pts) { const d = Math.hypot(qx - px, qy - py); if (rem <= 0) break; const f = Math.min(1, rem / d); g.lineTo(px + (qx - px) * f, py + (qy - py) * f); rem -= d; px = qx; py = qy; }
      g.stroke(); }
  }

  function render(time, w, h) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false); renderer.setViewport(0, 0, w, h);
    let t = clamp(time, 0, meta.seconds); if (reduced) t = t < 6 ? 3.5 : t < 16.2 ? 15.5 : t < 25 ? 24 : meta.seconds;
    const port = h > w, key = port ? 'port' : 'land', L = LAY[key];
    if (pic.width !== L.W || pic.height !== L.H) { pic.width = L.W; pic.height = L.H; texture.dispose(); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(ground[key], 0, 0);

    // ---------- the name card (0 to 6 s), then the name as a quiet header for the rest ----------
    const C = L.card, rise = s5((t - T.rise[0]) / (T.rise[1] - T.rise[0]));
    const cardA = 1 - sstep((t - T.rise[0]) / 0.7);
    frame(C, s5((t - T.frame[0]) / (T.frame[1] - T.frame[0])), cardA);
    const nA = sstep((t + 0.25) / 1.1), yA = sstep((t - 1.0) / 1.0), pA = sstep((t - 1.7) / 1.0);
    if (cardA > 0.003) {
      if (port) W.nameP.forEach((ln, i) => text(ln, L.name[0], L.name[1] + i * L.nameDy + (1 - nA) * 10, L.name[2], 600, PAPER, nA * cardA));
      else text(W.name, L.name[0], L.name[1] + (1 - nA) * 10, L.name[2], 600, PAPER, nA * cardA);
      text(W.years, L.years[0], L.years[1], L.years[2], 400, SECOND, yA * cardA);
      const pl = port ? W.pioneerP : [W.pioneer]; pl.forEach((ln, i) => text(ln, L.pion[i][0], L.pion[i][1], L.pionPx, 400, SECOND, pA * cardA));
    }
    const headA = sstep((t - T.rise[0] - 0.3) / 0.8);
    text(W.name, L.head[0], L.head[1] + (1 - headA) * 8, L.head[2], 600, PAPER, headA * 0.95);
    text(W.years, L.headYears[0], L.headYears[1] + (1 - headA) * 6, L.headYears[2], 400, DIM, headA * 0.9);

    // ---------- the light: one steady amber light, his only presence ----------
    // card: it rests above the name; villages: it moves among the village lights; then west to New Delhi; award: it
    // rests by 1981; centenary: it travels the line from 1926 to November 2026.
    const [vx, vy, vrx, vry] = L.vill, [dx, dy] = L.delhi, vpos = (i) => [vx + villages[i].u * vrx, vy + villages[i].v * vry];
    let lx = C.x, ly = port ? L.name[1] - 96 : L.name[1] - 74, lr = 30, la = sstep((t - 0.3) / 1.4);
    { // through the villages: from the card's place to the first village, then village to village
      const k0 = s5((t - T.rise[0]) / (T.vill[1] - T.rise[0])); const p0 = vpos(visitOrder[0]); lx = lerp(lx, p0[0], k0); ly = lerp(ly, p0[1], k0);
      const vk = clamp((t - T.visit[0]) / (T.visit[1] - T.visit[0])) * (visitOrder.length - 1), vi = Math.floor(Math.min(vk, visitOrder.length - 1.0001)), vf = s5(vk - vi);
      if (t > T.visit[0]) { const a = vpos(visitOrder[vi]), b = vpos(visitOrder[Math.min(vi + 1, visitOrder.length - 1)]); lx = lerp(a[0], b[0], vf); ly = lerp(a[1], b[1], vf); }
    }
    // the journey west: a gentle arc from the last village to New Delhi
    const tk = s5((t - T.travel[0]) / (T.travel[1] - T.travel[0]));
    const pA0 = vpos(visitOrder[visitOrder.length - 1]), mid = [(pA0[0] + dx) / 2, Math.min(pA0[1], dy) - (port ? 120 : 90)];
    if (t > T.travel[0]) { const p = bez(pA0, mid, [dx, dy], tk); lx = p[0]; ly = p[1]; }

    const routeA = win(t, T.rise[0] + 0.2, T.award[0] + 0.6, 0.8, 0.9);
    if (routeA > 0.003) {
      g.globalCompositeOperation = 'lighter';
      // the villages
      const vA = sstep((t - T.vill[0]) / (T.vill[1] - T.vill[0])) * routeA;
      const vk = clamp((t - T.visit[0]) / (T.visit[1] - T.visit[0])) * (visitOrder.length - 1);
      villages.forEach((v, i) => { const [x, y] = vpos(i), ord = visitOrder.indexOf(i), lit = sstep((vk - ord + 0.3) / 0.6);
        glow(SPR.paper, x, y, (14 + 8 * lit) * v.s, vA * (0.45 + 0.4 * lit + 0.05 * Math.sin(t * 0.9 + v.ph))); });
      // the trail: a fine amber line behind the light as it travels west
      if (t > T.travel[0]) { g.globalAlpha = 0.55 * routeA; g.strokeStyle = AMBER; g.lineWidth = 1.6; g.setLineDash([2, 7]); g.beginPath();
        for (let i = 0; i <= 60; i++) { const k = (i / 60) * tk, p = bez(pA0, mid, [dx, dy], k); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); g.setLineDash([]); }
      // New Delhi: a quiet ring that lights when the light arrives
      const dA = sstep((t - T.travel[0] - 0.4) / 0.8) * routeA, arr = sstep((tk - 0.85) / 0.15);
      g.globalAlpha = (0.35 + 0.4 * arr) * dA; g.strokeStyle = PAPER; g.lineWidth = 1.4; g.beginPath(); g.arc(dx, dy, 13 + 3 * arr, 0, Math.PI * 2); g.stroke();
      glow(SPR.paper, dx, dy, 16, (0.3 + 0.5 * arr) * dA);
      g.globalCompositeOperation = 'source-over';
      text(W.kok, L.kokLab[0], L.kokLab[1], L.labPx, 600, SECOND, vA * 0.95);
      text(W.delhi, L.delhiLab[0], L.delhiLab[1], L.labPx, 600, SECOND, dA * 0.95);
      para(W.taught, L.sent[0], L.sent[1], L.sent[2], 400, PAPER, win(t, T.taught[0], T.taught[1]) * routeA, L.sent[3]);
      para(W.led, L.sent[0], L.sent[1], L.sent[2], 400, PAPER, win(t, T.led[0], T.led[1] + 0.6) * routeA, L.sent[3]);
    }

    // ---------- 1981 ----------
    const awA = win(t, T.award[0] + 0.3, T.award[1] + 0.2, 1.0, 0.8);
    const yK = sstep((t - T.award[0] - 0.3) / 1.2);
    text(W.year, L.year[0], L.year[1] + (1 - yK) * 12, L.year[2], 600, PAPER, awA);
    const aw = port ? W.awardP : [W.award], aA = awA * sstep((t - T.award[0] - 1.3) / 0.9);
    aw.forEach((ln, i) => text(ln, L.award[i][0], L.award[i][1], L.awardPx, 600, SECOND, aA));
    text(W.first, L.first[0], L.first[1], L.first[2], 400, PAPER, awA * sstep((t - T.award[0] - 2.4) / 0.9));
    text(W.honour, L.honour[0], L.honour[1], L.honour[2], 400, DIM, awA * sstep((t - T.award[0] - 3.4) / 0.9));
    // the light moves from New Delhi to rest above the year
    const ak = s5((t - T.award[0]) / 1.6), yTop = [L.year[0], L.year[1] - L.year[2] * 0.62];
    if (t > T.award[0]) { lx = lerp(dx, yTop[0], ak); ly = lerp(dy, yTop[1], ak); }

    // ---------- his centenary: 1926 to November 2026 ----------
    const cA = win(t, T.cent[0] + 0.2, T.end + 5, 0.9, 0.5);
    const [x0, x1, cy] = L.line, xOf = (yr) => lerp(x0, x1, (yr - 1926) / 100), lineK = s5((t - T.cent[0] - 0.3) / 2.0);
    if (cA > 0.003) {
      // the line: his years bright, then on, fainter, to the centenary
      const xe = lerp(x0, x1, lineK), x98 = xOf(1998);
      g.lineCap = 'round'; g.globalAlpha = 0.85 * cA; g.strokeStyle = SECOND; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x0, cy); g.lineTo(Math.min(xe, x98), cy); g.stroke();
      if (xe > x98) { g.globalAlpha = 0.4 * cA; g.lineWidth = 1.4; g.setLineDash([3, 6]); g.beginPath(); g.moveTo(x98, cy); g.lineTo(xe, cy); g.stroke(); g.setLineDash([]); }
      for (const [x, k] of [[x0, 0], [x98, (x98 - x0) / (x1 - x0)], [x1, 1]]) { const on = sstep((lineK - k + 0.02) / 0.04);
        g.globalAlpha = cA * on; g.fillStyle = PAPER; g.beginPath(); g.arc(x, cy, k === 1 ? 5 : 4, 0, Math.PI * 2); g.fill(); }
      text(W.born, x0, L.lab1, port ? 34 : 34, 600, PAPER, cA);
      const yr98 = sstep((lineK - 0.72) / 0.1); text('1998', x98, cy - 32, 26, 400, DIM, cA * yr98 * 0.9);
      const endA = cA * sstep((lineK - 0.92) / 0.08);
      text(W.cent, x1, L.lab1, 34, 600, PAPER, endA, 'right');
      W.centTextP.forEach((ln, i) => text(ln, x1, L.lab2 + i * L.labTextPx * 1.3, L.labTextPx, 400, SECOND, endA * sstep((t - T.cent[0] - 2.2) / 0.8), 'right'));
      // when the light reaches the centenary, one slow ring goes out from it, once
      const rk = (lineK - 0.97) / 0.03 > 0 ? (t - T.cent[0] - 2.3) / 2.4 : -1;
      if (rk > 0 && rk < 1) { g.globalAlpha = 0.5 * Math.sin(Math.PI * rk) * cA; g.strokeStyle = AMBER; g.lineWidth = 1.6; g.beginPath(); g.arc(x1, cy, lerp(10, 70, s5(rk)), 0, Math.PI * 2); g.stroke(); }
      if (t > T.cent[0]) { const ck = s5((t - T.cent[0] - 0.3) / 2.0), cx = lerp(x0, x1, ck), from = sstep((t - T.cent[0]) / 0.8);
        lx = lerp(yTop[0], cx, from); ly = lerp(yTop[1], cy, from); }
    }

    // the light itself, drawn last
    g.globalCompositeOperation = 'lighter';
    const breath = 1 + 0.04 * Math.sin(t * 0.8);
    glow(SPR.amber, lx, ly, lr * breath * (port ? 1.15 : 1), la * 0.95);
    g.globalCompositeOperation = 'source-over';

    g.globalAlpha = 1; texture.needsUpdate = true; renderer.render(scene, camera);
  }
  function dispose() { texture.dispose(); geo.dispose(); mat.dispose(); renderer.dispose(); }
  return { render, dispose };
}

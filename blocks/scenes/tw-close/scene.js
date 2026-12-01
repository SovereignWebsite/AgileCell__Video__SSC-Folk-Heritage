// In one breath, who to call, credits: film 4 ("Two teams, one purpose"), the scenes pitch, cta and credits, for both cuts.
// 0 to 7 s: the two teams settle either side; the first team's tracker stays closed on its own side (a locked folder, no
// rows), while the film work sits open in the cell's folder between them. 7 to 20 s: the pitch, word for word, phrase by
// phrase: the agents' lights answer the first phrase, the second (the people's) is set in amber, and a row of signed commits
// from the real history the third. 20 to 29 s: the call to action, exactly as the claims give it, each contact with its
// team's light. 29 to 34 s: the credits, the lights resting in one line under them.
// People only as lights; no tracker rows, Chat messages, session IDs or private names. A lab scene component (see
// ../../lab/harness.js). render(t) is a pure function of t. Apache-2.0. By cl-1.productions.ssc (account A), for film 4.
import { DATA } from './data.js';
import { C, FONT, rgba, seed, drawFolder, drawLight, drawCommitChip, chipWidth, roundRect, groundShadow } from './kit.js';

const SRC = { url: 'https://sevensistersconservatoire.org/get-involved/preparations/how-our-agents-work/', title: 'How our agents work', publisher: 'Seven Sisters Conservatoire' };
export const meta = {
  id: 'tw-close',
  title: 'In one breath, who to call, credits',
  beat: 'The two teams settle either side, the tracker closed on its own side and the film work open between them (0 to 7 s); the pitch, word for word, phrase by phrase (7 to 20 s); the call to action with both contacts (20 to 29 s); the credits (29 to 34 s). Main film spans 0 to 20.1, 20.1 to 28.9, 28.9 to 33.9; the elevator cut 7 to 20.1, 20.1 to 28.9, 28.9 to 31.9.',
  seconds: 34,
  sources: [
    { claim: 'Elevator pitch: "A small team of named AI agents does the research, drafting and tracking; people decide, sign and send; and every step is recorded where you can see it." (film 4 claims, 19; kept word for word, with the tracker kept with the team)', ...SRC },
    { claim: 'Call to action: "Want agents like these for your work? Talk to Mondweep Chakravorty, through sevensistersconservatoire.org, or Dinis Cruz at sovereignwebsite.ai." (film 4 claims, 20)', ...SRC },
    { claim: 'Films made in reviewed versions; pictures drawn in code; voice made by AI and labelled (film 4 claims, 12)', ...SRC },
    { claim: 'Signed commits: this repository\'s git log (public)', url: 'https://github.com/SovereignWebsite/AgileCell__Video__SSC-Folk-Heritage', title: 'The cell\'s repository', publisher: 'AgileCell__Video__SSC-Folk-Heritage' },
  ],
};

// ---- the words, exactly (film4/claims.md 19 and 20; the credits as film4/v0.1/scenes.json gives them) ----
const PITCH = [ // the three phrases, as runs that layouts break into lines
  'A small team of named AI agents does the research, drafting and tracking;',
  'people decide, sign and send;',
  'and every step is recorded where you can see it.',
];
const W = {
  breath: 'In one breath',
  q: 'Want agents like these for your work?', qp: ['Want agents like these', 'for your work?'],
  c1: ['Talk to Mondweep Chakravorty,', 'through sevensistersconservatoire.org,'], c2: ['or Dinis Cruz', 'at sovereignwebsite.ai.'],
  credits: ['Source: ‘How our agents work’, sevensistersconservatoire.org.', 'Pictures drawn in code. No real tracker rows or Chat messages are shown.', 'Voice made by AI', 'Made by AI agents, approved by people'],
  creditsP: [['Source: ‘How our agents work’,', 'sevensistersconservatoire.org.'], ['Pictures drawn in code.', 'No real tracker rows or Chat messages are shown.'], ['Voice made by AI'], ['Made by AI agents, approved by people']],
};

// ---- when things happen; spans: main pitch 0 to 20.1, cta 20.1 to 28.9, credits 28.9 to 33.9; elevator pitch 7 to 20.1 ----
const T = { settle: 0.2, tracker: 1.2, open: 3.0, breath: 6.0, pitch: [7.3, 13.0, 15.3], toText: 6.6, cta: 20.1, q: 20.4, cards: [21.4, 23.6], credits: 28.9, end: 34 };

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const s5 = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
const NF = DATA.keys.filter((k) => k.side === 'first').length, NS = DATA.keys.filter((k) => k.side === 'second').length;

// ---- layouts; words outside the top 8% and the bottom 26% ----
// pitch lines: [[phrase index, text], ...] per line, so a phrase can end mid-line
const LAY = {
  land: { W: 1280, H: 720,
    cl: { first: [[300, 200, 140, 56], [92, 290, 44, 120], [0, 0, 0, 0], [140, 252, 56, 40]], second: [[900, 200, 110, 56], [1188, 290, 40, 120], [0, 0, 0, 0], [1140, 398, 48, 40]] }, // [intro, pitch, (credits: the row), cta] centre and spread
    tracker: [300, 400, 230, 124], folder: [900, 404, 300, 160], breath: [640, 112, 26],
    pitch: { px: 37, y0: 228, dy: 60, lines: [[[0, 'A small team of named AI agents does the research,']], [[0, 'drafting and tracking; '], [1, 'people decide, sign and send;']], [[2, 'and every step is recorded where you can see it.']]] },
    person: null, chips: { y: 448, gap: 16, size: 20 },
    q: [[640, 120, 44]], cards: [[640, 252, 760, 124], [640, 400, 760, 124]], cardPx: [34, 34],
    credits: { y0: 170, dy: 52, px: [26, 26, 30, 30] }, row: [474, 390, 890] },
  port: { W: 720, H: 1280,
    cl: { first: [[190, 310, 110, 70], [180, 300, 120, 56], [0, 0, 0, 0], [200, 820, 100, 40]], second: [[540, 310, 90, 70], [550, 300, 90, 56], [0, 0, 0, 0], [530, 820, 80, 40]] },
    tracker: [190, 560, 230, 130], folder: [520, 556, 260, 160], breath: [360, 150, 26],
    pitch: { px: 38, y0: 440, dy: 54, lines: [[[0, 'A small team of named AI agents']], [[0, 'does the research, drafting']], [[0, 'and tracking;']], [[1, 'people decide, sign and send;']], [[2, 'and every step is recorded']], [[2, 'where you can see it.']]] },
    chips: { y: 800, gap: 10, size: 20, stack: true },
    q: [[360, 150, 44], [360, 202, 44]], cards: [[360, 380, 660, 160], [360, 590, 660, 160]], cardPx: [34, 34],
    credits: { y0: 330, dy: 46, px: [26, 26, 30, 30] }, row: [700, 110, 610] },
};

export async function create({ canvas, THREE }) {
  try { await Promise.all([400, 600].map(async (wt) => { const f = new FontFace('SSC Inter', `url(${new URL(`../newsreel-desk/fonts/inter-latin-${wt}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(wt) }); await f.load(); document.fonts.add(f); })); } catch (e) { /* system sans */ }
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(1); renderer.setClearColor(0x0b1420, 1);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
  const geo = new THREE.PlaneGeometry(2, 2), mat = new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false });
  const quad = new THREE.Mesh(geo, mat); quad.frustumCulled = false; scene.add(quad);
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  let texture = null;
  const meas = document.createElement('canvas').getContext('2d');
  const font = (px, wt) => `${wt} ${px}px ${FONT}`;
  const width = (s, px, wt) => { meas.font = font(px, wt); return meas.measureText(s).width; };
  const fit = (s, px, wt, maxW) => { const w = width(s, px, wt); return w > maxW ? Math.floor(px * maxW / w) : px; };

  const rnd = seed('tw-close film 4');
  const grain = document.createElement('canvas'); grain.width = grain.height = 256;
  { const gg = grain.getContext('2d'), im = gg.createImageData(256, 256); for (let i = 0; i < im.data.length; i += 4) { const v = rnd() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } gg.putImageData(im, 0, 0); }
  let grainPat = null;
  const constel = (n) => { const out = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2.39996 + (rnd() - 0.5) * 0.3, r = 0.35 + 0.65 * Math.sqrt((i + 0.5) / n); out.push([Math.cos(a) * r, Math.sin(a) * r, rnd() * 6.28, rnd() * 6.28]); } return out; };
  const offF = constel(NF), offS = constel(NS);

  const text = (s, x, y, px, wt, col, a, align = 'center') => {
    if (a <= 0.003) return;
    g.save(); g.globalAlpha = clamp(a); g.font = font(px, wt); g.textAlign = align; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(4,8,16,0.9)'; g.shadowBlur = px * 0.45; g.fillStyle = col; g.fillText(s, x, y); g.restore();
  };

  function render(time, w, h) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
    renderer.setViewport(0, 0, w, h);
    if (cv.width !== w || cv.height !== h || !texture) { cv.width = w; cv.height = h; if (texture) texture.dispose();
      texture = new THREE.CanvasTexture(cv); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter; texture.magFilter = THREE.LinearFilter; mat.map = texture; mat.needsUpdate = true; grainPat = null; }
    const t = clamp(time, 0, meta.seconds), port = h > w, L = LAY[port ? 'port' : 'land'], sx = w / L.W, sy = h / L.H;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    const bgc = g.createRadialGradient(w * 0.5, h * (port ? 0.4 : 0.45), 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.75);
    bgc.addColorStop(0, '#16304a'); bgc.addColorStop(0.45, '#12263a'); bgc.addColorStop(1, '#070d16'); g.fillStyle = bgc; g.fillRect(0, 0, w, h);
    if (!grainPat) grainPat = g.createPattern(grain, 'repeat');
    g.globalAlpha = 0.035; g.globalCompositeOperation = 'overlay'; g.fillStyle = grainPat; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.setTransform(sx, 0, 0, sy, 0, 0);

    // phases: intro -> pitch (kP) -> cta (kC) -> credits (kR)
    const kP = s5((t - T.toText) / 1.2), kC = s5((t - T.cta) / 1.1), kR = s5((t - T.credits) / 1.0);
    const introA = 1 - kP, pitchA = kP * (1 - sstep((t - T.cta) / 0.5)), ctaA = sstep((t - T.cta - 0.2) / 0.5) * (1 - sstep((t - T.credits) / 0.45));

    // ---- intro objects: the tracker, closed and locked, on the first team's side; the film work open in the cell's folder ----
    if (introA > 0.003) {
      const tr = L.tracker, ta = (0.65 + 0.35 * sstep((t - T.tracker) / 0.8)) * introA;
      if (ta > 0.003) {
        g.save(); g.globalAlpha = ta; const x0 = tr[0] - tr[2] / 2, y0 = tr[1] - tr[3] / 2;
        groundShadow(g, tr[0], y0 + tr[3] + 8, tr[2] * 0.6, 12, 0.55);
        const gr = g.createLinearGradient(0, y0, 0, y0 + tr[3]); gr.addColorStop(0, '#3a3440'); gr.addColorStop(1, '#241f2a');
        roundRect(g, x0, y0, tr[2], tr[3], 12); g.fillStyle = gr; g.fill(); g.strokeStyle = rgba(C.first, 0.8); g.lineWidth = 2; g.stroke();
        g.strokeStyle = 'rgba(243,234,216,0.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + 14, y0 + 3.5); g.lineTo(x0 + tr[2] - 14, y0 + 3.5); g.stroke();
        g.strokeStyle = rgba(C.first, 0.35); g.beginPath(); g.moveTo(x0 + 12, y0 + tr[3] * 0.38); g.lineTo(x0 + tr[2] - 12, y0 + tr[3] * 0.38); g.stroke(); // the lid's seam
        const lx = tr[0], ly = y0 + tr[3] * 0.62; g.fillStyle = '#1a1620'; roundRect(g, lx - 20, ly - 14, 40, 32, 7); g.fill(); g.strokeStyle = C.paper; g.lineWidth = 2; g.stroke();
        g.beginPath(); g.arc(lx, ly - 14, 11, Math.PI, 0); g.stroke(); g.fillStyle = C.paper; g.beginPath(); g.arc(lx, ly + 1, 4, 0, 7); g.fill(); g.fillRect(lx - 1.5, ly + 2, 3, 8);
        g.restore();
      }
      const fo = L.folder, fa = (0.65 + 0.35 * sstep((t - T.open) / 0.8)) * introA;
      drawFolder(g, { x: fo[0], y: fo[1], w: fo[2], h: fo[3], label: 'SSC-Folk-Heritage', sheets: ['film4', 'film3', 'film'], open: 0.3 + 0.5 * s5((t - T.open) / 1.6), signed: true, alpha: fa, glow: 0.5 * sstep((t - T.open - 0.6) / 1.0) });
    }

    // ---- the two constellations, moving between their places for each part ----
    const place = (arr) => { const m = (u, v, k) => u.map((x, i) => lerp(x, v[i], k)); return m(m(arr[0], arr[1], kP), arr[3], kC); }; // [intro, pitch, (unused), cta]
    const P1 = place(L.cl.first), P2 = place(L.cl.second);
    const row = L.row, rowPos = (i, side) => { const total = NF + NS, j = side === 'first' ? i : NF + i; return [lerp(row[1], row[2], total > 1 ? j / (total - 1) : 0), row[0]]; };
    const lightsA = 0.55 + 0.45 * sstep((t - T.settle) / 0.8);
    const p1Pulse = Math.exp(-Math.pow((t - T.pitch[0] - 1.2) / 1.2, 2));
    const drawTeam = (offs, P, colr, side) => offs.forEach((o, i) => {
      const r = rowPos(i, side); let x = lerp(P[0] + o[0] * P[2], r[0], kR), y = lerp(P[1] + o[1] * P[3], r[1], kR); y += Math.sin(t * 0.7 + o[2]) * 2.2 * (1 - kR);
      const bright = 0.2 + 0.7 * p1Pulse;
      drawLight(g, { x, y, r: kC > 0.5 && kR < 0.5 ? 8 : 9, color: colr, alpha: lightsA * (1 - 0.3 * kC * (1 - kR)), pulse: bright, phase: t * 0.4 + o[3], ring: !port || kR < 0.5 });
    });
    drawTeam(offF, P1, C.first, 'first'); drawTeam(offS, P2, C.studio, 'second');

    // ---- the pitch ----
    text(W.breath, L.breath[0], L.breath[1], L.breath[2], 400, C.second, sstep((t - T.breath) / 0.7) * (1 - sstep((t - T.cta) / 0.5)));
    if (pitchA > 0.003) {
      const PL = L.pitch, maxW = L.W - 70; let px = PL.px; for (const ln of PL.lines) px = Math.min(px, fit(ln.map((r) => r[1]).join(''), PL.px, 600, maxW));
      PL.lines.forEach((ln, li) => { const y = PL.y0 + li * PL.dy, tot = ln.reduce((s, r) => s + width(r[1], px, 600), 0); let x = L.W / 2 - tot / 2;
        ln.forEach(([ph, s]) => { const a = sstep((t - T.pitch[ph]) / 0.7) * pitchA, col = ph === 1 ? C.amber : C.paper; text(s, x, y + (1 - sstep((t - T.pitch[ph]) / 0.7)) * 8, px, 600, col, a, 'left'); x += width(s, px, 600); }); });
      // the second phrase, the people's, is the one amber thing on screen
      // the third phrase: signed commits from the real history, in a row (landscape) or a stack (portrait)
      const ch = L.chips, cs = DATA.commits;
      if (ch.stack) cs.forEach((c, i) => drawCommitChip(g, { x: L.W / 2, y: ch.y + i * 48, sha: c.sha, agent: c.agent, color: c.side === 'first' ? C.first : C.studio, alpha: sstep((t - T.pitch[2] - 0.8 - i * 0.35) / 0.5) * pitchA, size: ch.size }));
      else { const tot = cs.reduce((s, c) => s + chipW(c, ch.size), 0) + ch.gap * (cs.length - 1); let x = L.W / 2 - tot / 2;
        cs.forEach((c, i) => { const cw = chipW(c, ch.size); drawCommitChip(g, { x, y: ch.y, al: 'left', sha: c.sha, agent: c.agent, color: c.side === 'first' ? C.first : C.studio, alpha: sstep((t - T.pitch[2] - 0.8 - i * 0.35) / 0.5) * pitchA, size: ch.size }); x += cw + ch.gap; }); }
    }

    // ---- the call to action ----
    if (ctaA > 0.003) {
      const qs = L.q.length > 1 ? W.qp : [W.q]; const qpx = Math.min(...qs.map((s) => fit(s, L.q[0][2], 600, L.W - 70)));
      L.q.forEach((p, i) => text(qs[i], p[0], p[1], qpx, 600, C.paper, sstep((t - T.q - i * 0.15) / 0.6) * ctaA));
      [[W.c1, C.first], [W.c2, C.studio]].forEach(([lines, colr], i) => {
        const c = L.cards[i], a = sstep((t - T.cards[i]) / 0.6) * ctaA, rise = (1 - s5((t - T.cards[i]) / 0.7)) * 16; if (a <= 0.003) return;
        const x0 = c[0] - c[2] / 2, y0 = c[1] - c[3] / 2 + rise;
        g.save(); g.globalAlpha = a; groundShadow(g, c[0], y0 + c[3] + 8, c[2] * 0.55, 12, 0.5);
        const gr = g.createLinearGradient(0, y0, 0, y0 + c[3]); gr.addColorStop(0, '#1f3c57'); gr.addColorStop(1, '#132a40'); roundRect(g, x0, y0, c[2], c[3], 16); g.fillStyle = gr; g.fill();
        g.strokeStyle = rgba(colr, 0.85); g.lineWidth = 2; roundRect(g, x0 + 1, y0 + 1, c[2] - 2, c[3] - 2, 16); g.stroke();
        g.strokeStyle = 'rgba(243,234,216,0.24)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + 18, y0 + 4.5); g.lineTo(x0 + c[2] - 18, y0 + 4.5); g.stroke(); g.restore();
        drawLight(g, { x: x0 + 52, y: y0 + c[3] / 2, r: 10, color: colr, alpha: a, pulse: 0.3 + 0.5 * Math.exp(-Math.pow((t - T.cards[i] - 0.4) / 0.5, 2)), phase: t * 0.5 });
        const tx = x0 + 100, room = c[2] - 100 - 24, px0 = Math.min(fit(lines[0], L.cardPx[0], 600, room), fit(lines[1], L.cardPx[1], 600, room));
        text(lines[0], tx, y0 + c[3] / 2 - px0 * 0.75, px0, 600, C.paper, a, 'left');
        text(lines[1], tx, y0 + c[3] / 2 + px0 * 0.75, px0, 400, C.paper, a, 'left');
      });
    }

    // ---- the credits ----
    const cr = L.credits, rA = sstep((t - T.credits - 0.15) / 0.45);
    if (rA > 0.003) {
      let y = cr.y0; const groups = port ? W.creditsP : W.credits.map((s) => [s]);
      groups.forEach((gp, i) => { const px = Math.min(...gp.map((s) => fit(s, cr.px[i], i >= 2 ? 600 : 400, L.W - 60)));
        gp.forEach((s) => { text(s, L.W / 2, y, px, i >= 2 ? 600 : 400, i >= 2 ? C.paper : C.second, rA); y += cr.dy; }); if (i === 1) y += cr.dy * 0.4; });
      // a hairline under the last line, with the lights resting on it
      g.save(); g.globalAlpha = rA * 0.5; g.strokeStyle = rgba(C.paper, 0.4); g.lineWidth = 1; g.beginPath(); g.moveTo(L.row[1] - 30, L.row[0] + 0.5); g.lineTo(L.row[2] + 30, L.row[0] + 0.5); g.stroke(); g.restore();
    }

    texture.needsUpdate = true;
    renderer.render(scene, camera);
  }
  const chipW = (c, size) => chipWidth(meas, c.sha, c.agent, size);
  function dispose() { if (texture) texture.dispose(); geo.dispose(); mat.dispose(); renderer.dispose(); }
  return { render, dispose };
}

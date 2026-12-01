// Two accounts, one repository: film 4 ("Two teams, one purpose"), the scenes cell, open, together and milestones.
// 0 to 10 s, the second team: the cell's one repository (a folder with its real files), one website (a page with the
// cell's address) and one small team of named agents, as lights with their names.
// 10 to 20 s, in the open: each agent's public key comes out as a card, with the identicon made from its real signing
// fingerprint (site/keys/*.json, public fields only); signed commits go into the folder; then one exact version waits at
// a gate until a person (the one amber light) approves it, and only then reaches the website.
// 20 to 32 s, together: the first team's agents light on the other side of a glass wall; the two teams never touch, but
// both send signed commits, the real short shas and agent names from this repository's git log, oldest first, into one
// shared history that runs down into the one folder.
// 32 to 40 s, the work so far: the cell's board (board.json's columns and card ids) fills, and the two milestones light.
// People only as lights; no tracker rows, Chat messages, session IDs or private names. A lab scene component (see
// ../../lab/harness.js). render(t) is a pure function of t. Apache-2.0. By cl-1.productions.ssc (account A), for film 4.
import { DATA } from './data.js';
import { C, FONT, rgba, seed, drawFolder, drawLight, namePill, drawKeyCard, drawIdenticon, drawCommitChip, chipWidth, drawGate, drawPage, drawBoard } from './kit.js';

const SRC = { url: 'https://sevensistersconservatoire.org/get-involved/preparations/how-our-agents-work/', title: 'How our agents work', publisher: 'Seven Sisters Conservatoire' };
export const meta = {
  id: 'tw-two',
  title: 'Two accounts, one repository',
  beat: 'The second team: one repository, one website, a small team of named agents (0 to 10 s); every agent signs with its own key, and a person approves the exact version before release (10 to 20 s); two accounts behind a glass wall send signed commits from the real git log into one history (20 to 32 s); the board fills and the two milestones light (32 to 40 s).',
  seconds: 40,
  sources: [
    { claim: 'An agile cell is Dinis Cruz\'s way of organising AI agents around one piece of work: one repository, one website, one small team of named agents (film 4 claims, 9)', ...SRC },
    { claim: 'Every agent signs its work with its own key; anyone can read the cell\'s board and history (film 4 claims, 11; site/keys/)', ...SRC },
    { claim: 'Films in reviewed versions; nothing released until people approve the exact version (film 4 claims, 12)', ...SRC },
    { claim: 'The two teams run in different accounts and cannot message each other directly; they work through the cell\'s repository, in the open and signed, each side keeping its own rules (film 4 claims, 13)', ...SRC },
    { claim: 'The conservatoire approved films 1 and 2 on 30 November 2026; on 1 December 2026 it commissioned film 3 by a pull request to the cell (film 4 claims, 15 and 16)', ...SRC },
    { claim: 'Commits, agents and keys: this repository\'s git log, site/keys/*.json and board.json (public)', url: 'https://github.com/SovereignWebsite/AgileCell__Video__SSC-Folk-Heritage', title: 'The cell\'s repository', publisher: 'AgileCell__Video__SSC-Folk-Heritage' },
  ],
};

// ---- the words, exactly, in one place (from film4/claims.md and film4/v0.1/scenes.json) ----
const W = {
  kickA: 'The second team',
  subA: 'One repository, one website, one small team of named agents', subAp: ['One repository, one website,', 'one small team of named agents'],
  b1: 'Every agent signs its work with its own key', b1p: ['Every agent signs its work', 'with its own key'],
  b2: 'Released only when people approve the exact version', b2p: ['Released only when people', 'approve the exact version'],
  headC: 'Two accounts, one repository',
  subC: 'In the open, signed, each side keeping its own rules', subCp: ['In the open, signed,', 'each side keeping its own rules'],
  first: 'The first team', second: 'The second team',
  headD: 'Anyone can read the cell\'s board and history', headDp: ['Anyone can read the cell\'s', 'board and history'],
  m: [['30 Nov 2026', 'Films 1 and 2 approved by the conservatoire'], ['1 Dec 2026', 'Film 3 commissioned, by a pull request']],
};
const REPO = 'SSC-Folk-Heritage', ADDR = 'ssc-folk-heritage.video.cells.sovereignweb.site', SHEETS = ['cell.json', 'board.json', 'now.md'];

// ---- when things happen; film spans: cell 0 to 10, open 10 to 20, together 20 to 32, milestones 32 to 40 ----
const B = [0, 10, 20, 32], MOVE = 1.3;
const T = { folder: 0.2, kickA: 0.3, subA: 0.9, lights: 2.0, page: 5.6,
  b1: 10.5, cards: 10.9, bcommits: 13.2, b2: 15.2, gate: 15.4, toGate: 15.9, approve: 17.1, through: 17.6,
  headC: 20.5, subC: 21.1, wall: 20.6, team: 21.0, commits: [22.0, 30.6],
  headD: 32.5, board: [32.9, 35.6], m: [35.9, 37.3], end: 40 };

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const s5 = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;

// ---- the agents: from the public keys, one light each; the two sides ----
const STUDIO = DATA.keys.filter((k) => k.side === 'second'), FIRST = DATA.keys.filter((k) => k.side === 'first');
const COMMITS = DATA.commits;
const BCOMMITS = COMMITS.filter((c) => c.side === 'second').slice(-3); // the studio's last three, into the folder in beat 2
// the board's cards, interleaved so every lane fills at once (each card still goes to its real column)
const CARDS = (() => { const per = {}; DATA.board.cards.forEach((c) => (per[c[1]] = per[c[1]] || []).push(c)); const out = []; for (let r = 0; out.length < DATA.board.cards.length; r++) for (const col of DATA.board.columns) if (per[col] && per[col][r]) out.push(per[col][r]); return out; })();
const VERSION = BCOMMITS[BCOMMITS.length - 1]; // the exact version that waits at the gate

// ---- layouts in pixels per stage [A cell, B open, C together, D milestones]; words outside the top 8% and the bottom 26% ----
const LAY = {
  land: { W: 1280, H: 720, chip: 20, name: 24, card: 22,
    kickA: [640, 92, 26], subA: [[640, 134, 32]], b: [[640, 112, 34]], headC: [640, 94, 40], subC: [[640, 140, 28]], headD: [[640, 100, 36]],
    folder: [[690, 372, 320, 160], [690, 392, 270, 140], [640, 450, 320, 104], [640, 600, 260, 80]],
    page: [[1060, 362, 290, 196], [1095, 372, 230, 170], [1150, 460, 200, 140], [1150, 460, 200, 140]], pageA: [1, 1, 0, 0],
    gate: [905, 410, 100, 100], person: [905, 268],
    studioCol: { x: 104, y0: 222, dy: 82 }, cardW: 410, cardH: 70,
    clusters: { first: [205, 262, 150, 96], second: [1075, 262, 110, 96] }, clustersD: { first: [150, 300, 90, 120], second: [1130, 300, 70, 120] },
    sideLab: [[205, 390], [1075, 390]], wall: [640, 168, 520], slots: { y0: 194, dy: 44, n: 4 },
    board: [640, 290, 620, 250], ms: { x: 300, y: [458, 502], date: 30, text: 28, one: true } },
  port: { W: 720, H: 1280, chip: 22, name: 24, card: 22,
    kickA: [360, 140, 26], subA: [[360, 190, 32], [360, 232, 32]], b: [[360, 160, 34], [360, 204, 34]], headC: [360, 142, 38], subC: [[360, 192, 28], [360, 230, 28]], headD: [[360, 150, 34], [360, 194, 34]],
    folder: [[200, 772, 290, 170], [175, 786, 250, 150], [360, 852, 330, 100], [360, 1040, 300, 90]],
    page: [[548, 766, 280, 190], [590, 776, 220, 160], [600, 1040, 200, 140], [600, 1040, 200, 140]], pageA: [1, 1, 0, 0],
    gate: [395, 806, 80, 96], person: [395, 666],
    studioCol: { x: 66, y0: 318, dy: 82 }, cardW: 560, cardH: 68,
    clusters: { first: [180, 362, 120, 74], second: [548, 362, 100, 74] }, clustersD: { first: [180, 362, 120, 74], second: [548, 362, 100, 74] },
    sideLab: [[180, 480], [548, 480]], wall: [360, 280, 920], slots: { y0: 548, dy: 47, n: 4 },
    board: [360, 470, 660, 330], ms: { x: 70, y: [700, 820], date: 30, text: 28, one: false } },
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
  const fit = (s, px, wt, maxW) => { meas.font = font(px, wt); const w = meas.measureText(s).width; return w > maxW ? Math.floor(px * maxW / w) : px; };

  // seeded once: the grain, each team's constellation (offsets in units of its cluster size), each light's phase
  const rnd = seed('tw-two film 4');
  const grain = document.createElement('canvas'); grain.width = grain.height = 256;
  { const gg = grain.getContext('2d'), im = gg.createImageData(256, 256); for (let i = 0; i < im.data.length; i += 4) { const v = rnd() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } gg.putImageData(im, 0, 0); }
  let grainPat = null;
  const constel = (n) => { const out = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2.39996 + (rnd() - 0.5) * 0.3, r = n === 1 ? 0 : 0.35 + 0.65 * Math.sqrt((i + 0.5) / n); out.push([Math.cos(a) * r, Math.sin(a) * r, rnd() * 6.28]); } return out; };
  const offF = constel(FIRST.length), offS = constel(STUDIO.length);
  const lightIx = {}; FIRST.forEach((k, i) => (lightIx[k.agent] = ['first', i])); STUDIO.forEach((k, i) => (lightIx[k.agent] = ['second', i]));

  let cwCache = 0; const chipW = (size) => cwCache || (cwCache = Math.max(...COMMITS.map((c) => chipWidth(meas, c.sha, c.agent, size))));
  const text = (s, x, y, px, wt, col, a, align = 'center') => {
    if (a <= 0.003) return;
    g.save(); g.globalAlpha = clamp(a); g.font = font(px, wt); g.textAlign = align; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(4,8,16,0.9)'; g.shadowBlur = px * 0.45; g.fillStyle = col; g.fillText(s, x, y); g.restore();
  };
  // lines: one entry per layout line; the words are W.x (one line) or W.xp (split) as the layout asks
  const lines = (L, one, parts, px0, wt, col, a, maxW) => { const arr = L.length > 1 ? parts : [one]; const px = Math.min(...arr.map((s) => fit(s, L[0][2] || px0, wt, maxW)));
    L.forEach((p, i) => text(arr[i], p[0], p[1], px, wt, col, a)); };

  function render(time, w, h) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
    renderer.setViewport(0, 0, w, h);
    if (cv.width !== w || cv.height !== h || !texture) { cv.width = w; cv.height = h; if (texture) texture.dispose();
      texture = new THREE.CanvasTexture(cv); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter; texture.magFilter = THREE.LinearFilter; mat.map = texture; mat.needsUpdate = true; grainPat = null; }
    const t = clamp(time, 0, meta.seconds), port = h > w, L = LAY[port ? 'port' : 'land'], sx = w / L.W, sy = h / L.H, maxW = L.W - 80;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    // stage blend: k[i] is how far the move into stage i has gone
    const k = B.map((b, i) => (i === 0 ? 1 : s5((t - b) / MOVE)));
    const stageVal = (arr) => { let v = Array.isArray(arr[0]) ? arr[0].slice() : arr[0]; for (let i = 1; i < arr.length; i++) { if (Array.isArray(v)) v = v.map((x, j) => x + (arr[i][j] - arr[i - 1][j]) * k[i]); else v = v + (arr[i] - arr[i - 1]) * k[i]; } return v; };

    // ground: ink navy with a soft lift, a vignette and fine grain
    const bgc = g.createRadialGradient(w * 0.5, h * (port ? 0.42 : 0.46), 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.75);
    bgc.addColorStop(0, '#16304a'); bgc.addColorStop(0.45, '#12263a'); bgc.addColorStop(1, '#070d16'); g.fillStyle = bgc; g.fillRect(0, 0, w, h);
    if (!grainPat) grainPat = g.createPattern(grain, 'repeat');
    g.globalAlpha = 0.035; g.globalCompositeOperation = 'overlay'; g.fillStyle = grainPat; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.setTransform(sx, 0, 0, sy, 0, 0);

    // ---- where each light is: the studio in a column (A, B), then both teams as constellations (C, D) ----
    const col = L.studioCol, cl = L.clusters, cd = L.clustersD;
    const studioPos = (i) => { const pA = [col.x, col.y0 + i * col.dy], o = offS[i], pC = [cl.second[0] + o[0] * cl.second[2], cl.second[1] + o[1] * cl.second[3]], pD = [cd.second[0] + o[0] * cd.second[2], cd.second[1] + o[1] * cd.second[3]];
      return stageVal([pA, pA, pC, pD]); };
    const firstPos = (i) => { const o = offF[i], pC = [cl.first[0] + o[0] * cl.first[2], cl.first[1] + o[1] * cl.first[3]], pD = [cd.first[0] + o[0] * cd.first[2], cd.first[1] + o[1] * cd.first[3]], pS = [pC[0] - (port ? 60 : 120), pC[1]];
      return stageVal([pS, pS, pC, pD]); };
    const posOf = (agent) => { const q = lightIx[agent]; return q ? (q[0] === 'first' ? firstPos(q[1]) : studioPos(q[1])) : [L.W / 2, 0]; };
    // a light flares when its agent commits
    const flare = (agent) => { let f = 0; for (const c of COMMITS) if (c.agent === agent) { const tc = commitT(c); f = Math.max(f, Math.exp(-Math.pow((t - tc + 0.15) / 0.22, 2))); } for (const c of BCOMMITS) if (c.agent === agent) f = Math.max(f, Math.exp(-Math.pow((t - bT(c)) / 0.25, 2))); return f; };
    const commitT = (c) => { const i = COMMITS.indexOf(c); return lerp(T.commits[0], T.commits[1], COMMITS.length > 1 ? i / (COMMITS.length - 1) : 0); };
    const bT = (c) => T.bcommits + BCOMMITS.indexOf(c) * 0.55;

    // ---- the glass wall between the two accounts (C, D) ----
    const wallA = sstep((t - T.wall) / 1.2) * (1 - k[3]);
    if (wallA > 0.003) { const [wx, wy0, wy1] = L.wall, grow = s5((t - T.wall) / 1.4), y1 = lerp(wy0, wy1, grow);
      const gl = g.createLinearGradient(wx - 14, 0, wx + 14, 0); gl.addColorStop(0, rgba(C.glass, 0)); gl.addColorStop(0.5, rgba(C.glass, 0.1 * wallA)); gl.addColorStop(1, rgba(C.glass, 0));
      g.fillStyle = gl; g.fillRect(wx - 14, wy0, 28, y1 - wy0);
      g.strokeStyle = rgba(C.glass, 0.55 * wallA); g.lineWidth = 1.5; g.beginPath(); g.moveTo(wx - 5.5, wy0); g.lineTo(wx - 5.5, y1); g.moveTo(wx + 5.5, wy0); g.lineTo(wx + 5.5, y1); g.stroke();
      g.strokeStyle = rgba('#ffffff', 0.18 * wallA); g.lineWidth = 1; for (let yy = wy0 + 30; yy < y1 - 20; yy += 90) { g.beginPath(); g.moveTo(wx - 4, yy + 18); g.lineTo(wx + 4, yy); g.stroke(); } }

    // ---- the website and the folder ----
    const pg = stageVal(L.page), pageA = stageVal(L.pageA) * sstep((t - T.page) / 0.8);
    const pageProg = t < T.through ? 0.35 + 0.65 * s5((t - T.page) / 1.6) * (t < 10 ? 1 : 0.5) : lerp(0.675, 1, s5((t - T.through - 0.9) / 0.9));
    const fo = stageVal(L.folder), folderA = (0.55 + 0.45 * sstep((t - T.folder) / 0.8)) * (1 - sstep((t - B[3]) / 0.8));
    // a fine line from the folder to the page: the site is made from the repository
    if (pageA > 0.01 && folderA > 0.01) { const x0 = fo[0] + fo[2] / 2 + 8, x1 = pg[0] - pg[2] / 2 - 8, yy = (fo[1] + pg[1]) / 2 + 10, gateOn = sstep((t - T.gate) / 0.6) * (1 - k[2]);
      g.strokeStyle = rgba(C.paper, 0.32 * pageA * (1 - gateOn * 0.5)); g.setLineDash([4, 6]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke(); g.setLineDash([]); }
    drawPage(g, { x: pg[0], y: pg[1], w: pg[2], h: pg[3], address: ADDR, progress: pageProg, alpha: pageA, size: port ? 18 : 20 });
    const fBounds = drawFolder(g, { x: fo[0], y: fo[1], w: fo[2], h: fo[3], label: REPO, sheets: SHEETS, open: 0.15 + 0.35 * s5((t - T.folder) / 1.4) * (1 - k[2]) + 0.2 * k[2], signed: t > bT(BCOMMITS[0]) + 0.7, alpha: folderA,
      glow: Math.max(...BCOMMITS.map((c) => Math.exp(-Math.pow((t - bT(c) - 0.75) / 0.25, 2))), ...COMMITS.map((c) => 0.6 * Math.exp(-Math.pow((t - commitT(c) - 0.2) / 0.18, 2)) * (1 - k[3])), 0) });

    // ---- the gate and the person (B): the exact version waits, a person approves, it goes through to the page ----
    const gateA = sstep((t - T.gate) / 0.6) * (1 - sstep((t - B[2]) / 0.7));
    const open = s5((t - T.approve) / 0.6), approved = sstep((t - T.approve - 0.25) / 0.4);
    if (gateA > 0.003) {
      drawGate(g, { x: L.gate[0], y: L.gate[1], w: L.gate[2], h: L.gate[3], open, approved, alpha: gateA });
      const pp = L.person, pul = Math.exp(-Math.pow((t - T.approve) / 0.35, 2));
      g.save(); g.globalAlpha = gateA * 0.5; g.strokeStyle = rgba(C.amber, 0.5); g.setLineDash([3, 5]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(pp[0], pp[1] + 24); g.lineTo(L.gate[0], L.gate[1] - L.gate[3] / 2 - 46); g.stroke(); g.restore();
      drawLight(g, { x: pp[0], y: pp[1], r: 11, color: C.amber, alpha: gateA, pulse: 0.3 + 0.7 * pul, phase: t * 0.6 });
    }
    // the version chip: from the folder to the gate, waits, then through to the page
    const vA = sstep((t - T.toGate) / 0.4) * (1 - sstep((t - T.through - 1.1) / 0.4)) * (1 - k[2]);
    if (vA > 0.003) { const p0 = [fo[0] + fo[2] * 0.1, fo[1] - fo[3] / 2 - 10], p1 = [L.gate[0], L.gate[1] - L.gate[3] * 0.12 - 34], p2 = [pg[0], pg[1]];
      const a1 = s5((t - T.toGate) / 0.9), a2 = s5((t - T.through) / 1.0); let x = lerp(p0[0], p1[0], a1), y = lerp(p0[1], p1[1], a1) - Math.sin(Math.PI * a1) * 40; x = lerp(x, p2[0], a2); y = lerp(y, p2[1], a2) - Math.sin(Math.PI * a2) * 30;
      const sc = 0.82 - 0.35 * a2; g.save(); g.translate(x, y); g.scale(sc, sc);
      drawCommitChip(g, { x: 0, y: 0, sha: VERSION.sha, agent: '', color: C.studio, signed: true, alpha: vA, size: L.chip, lit: approved }); g.restore(); }

    // ---- lights: the studio (always), the first team (from C) ----
    STUDIO.forEach((key, i) => { const p = studioPos(i), a = sstep((t - T.lights - i * 0.55) / 0.6) * (1 - (port ? 1 : 0.55) * k[3]), f = flare(key.agent);
      drawLight(g, { x: p[0], y: p[1], r: port ? 9 : 10, color: C.studio, alpha: a, pulse: 0.15 + 0.85 * f, phase: t * 0.4 + offS[i][2] });
      // its name (A), its key card (B), its identicon (C)
      const nameA = a * (1 - k[1]);
      if (nameA > 0.003) namePill(g, { x: p[0] + 34, y: p[1], name: key.agent, color: C.studio, size: L.name, alpha: nameA });
      const cardA = sstep((t - T.cards - i * 0.6) / 0.6) * (1 - k[2]);
      if (cardA > 0.003) { const slide = (1 - s5((t - T.cards - i * 0.6) / 0.7)) * -30; drawKeyCard(g, { x: p[0] + 34 + L.cardW / 2 + slide, y: p[1], w: L.cardW, h: L.cardH, name: key.agent, fp: key.signing, color: C.studio, alpha: cardA, size: L.card }); }
      const idA = k[2] * (1 - k[3] * 0.4) * a; if (idA > 0.003) drawIdenticon(g, { x: p[0] + 16, y: p[1] - 30, size: 22, fp: key.signing, color: C.mint, alpha: idA });
    });
    FIRST.forEach((key, i) => { const p = firstPos(i), a = sstep((t - T.team - i * 0.14) / 0.7) * (1 - (port ? 1 : 0.55) * k[3]), f = flare(key.agent);
      drawLight(g, { x: p[0], y: p[1], r: port ? 9 : 10, color: C.first, alpha: a, pulse: 0.15 + 0.85 * f, phase: t * 0.4 + offF[i][2] });
      if (a > 0.003) drawIdenticon(g, { x: p[0] + 16, y: p[1] - 30, size: 22, fp: key.signing, color: C.mint, alpha: a * (1 - k[3] * 0.4) });
    });
    const labA = sstep((t - T.team - 0.6) / 0.7) * (1 - k[3]);
    text(W.first, L.sideLab[0][0], L.sideLab[0][1], 26, 600, C.first, labA); text(W.second, L.sideLab[1][0], L.sideLab[1][1], 26, 600, C.studio, labA);

    // ---- B: the studio's commits fly into the folder, small, signed ----
    for (const c of BCOMMITS) { const t0 = bT(c), u = s5((t - t0) / 0.75); if (t < t0 || u >= 1) continue; const p0 = posOf(c.agent), p1 = [fo[0], fo[1] - fo[3] * 0.35];
      const x = lerp(Math.max(p0[0] + 60, 190), p1[0], u), y = lerp(p0[1], p1[1], u) - Math.sin(Math.PI * u) * 60, sc = 0.9 - 0.4 * u;
      g.save(); g.translate(x, y); g.scale(sc, sc); drawCommitChip(g, { x: 0, y: 0, sha: c.sha, agent: c.agent, color: C.studio, alpha: sstep(u / 0.15) * (1 - sstep((u - 0.8) / 0.2)), size: L.chip }); g.restore(); }

    // ---- C: the shared history; newest on top, the stack runs down into the folder ----
    const histA = 1 - sstep((t - B[3]) / 0.7);
    if (t > T.commits[0] - 0.5 && histA > 0.003) {
      const S = L.slots, landed = COMMITS.map((c) => s5((t - commitT(c)) / 0.28)), m = landed.reduce((p, q) => p + q, 0);
      const fTop = (fBounds.top ?? fo[1]) - 4, cw = chipW(L.chip);
      g.save(); g.beginPath(); g.rect(0, S.y0 - S.dy * 0.55, L.W, fTop - (S.y0 - S.dy * 0.55)); g.clip();
      COMMITS.forEach((c, j) => { if (landed[j] <= 0) return; const y = S.y0 + (m - j - 1) * S.dy;
        if (y > fTop + 30) return; const into = sstep((y - (S.y0 + (S.n - 1) * S.dy)) / (S.dy * 0.9));
        const side = c.side === 'first' ? C.first : C.studio, newest = Math.exp(-Math.pow((t - commitT(c)) / 0.35, 2));
        drawCommitChip(g, { x: L.wall[0] - cw / 2, al: 'left', minW: cw, y, sha: c.sha, agent: c.agent, color: side, alpha: histA * landed[j] * (1 - into), size: L.chip, lit: newest }); });
      g.restore();
      // each commit's light travels from its agent to the top of the history
      for (const c of COMMITS) { const tc = commitT(c), u = (t - (tc - 0.42)) / 0.42; if (u <= 0 || u >= 1) continue; const p0 = posOf(c.agent), p1 = [L.wall[0] + (c.side === 'first' ? -1 : 1) * 150, S.y0];
        const e = s5(u), x = lerp(p0[0], p1[0], e), y = lerp(p0[1], p1[1], e) - Math.sin(Math.PI * e) * 26, colr = c.side === 'first' ? C.first : C.studio;
        g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, 20); gr.addColorStop(0, rgba(colr, 0.85 * histA)); gr.addColorStop(1, rgba(colr, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); g.restore();
        g.fillStyle = rgba('#ffffff', 0.9 * histA); g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    }

    // ---- D: the board fills, then the milestones light ----
    const boardA = sstep((t - T.board[0] + 0.3) / 0.6);
    if (boardA > 0.003) { const bd = L.board; drawBoard(g, { x: bd[0], y: bd[1], w: bd[2], h: bd[3], columns: DATA.board.columns, cards: CARDS, fill: s5((t - T.board[0]) / (T.board[1] - T.board[0])), alpha: boardA, size: port ? 24 : 22 }); }
    const ms = L.ms;
    W.m.forEach(([date, what], i) => { const a = sstep((t - T.m[i]) / 0.6), pul = Math.exp(-Math.pow((t - T.m[i] - 0.2) / 0.4, 2)); if (a <= 0.003) return;
      const y = ms.y[i], lx = ms.x;
      // one amber light: the person who approved (only the newest milestone's light is amber; the earlier one turns mint)
      const amberNow = i === 1 || t < T.m[1];
      drawLight(g, { x: lx, y: ms.one ? y : y + 18, r: 8, color: amberNow ? C.amber : C.mint, alpha: a, pulse: 0.2 + 0.8 * pul, ring: false });
      if (ms.one) { meas.font = font(ms.date, 600); const dw = meas.measureText(date + '  ').width; text(date, lx + 30, y, ms.date, 600, C.paper, a, 'left'); text(what, lx + 30 + dw, y, ms.text, 400, C.second, a, 'left'); }
      else { text(date, lx + 30, y, ms.date, 600, C.paper, a, 'left'); text(what, lx + 30, y + 40, fit(what, ms.text, 400, L.W - lx - 60), 400, C.second, a, 'left'); }
    });

    // ---- the words ----
    const fadeOut = (b) => 1 - sstep((t - b + 0.4) / 0.5);
    text(W.kickA, L.kickA[0], L.kickA[1], L.kickA[2], 400, C.second, sstep((t - T.kickA) / 0.7) * fadeOut(B[1]));
    lines(L.subA, W.subA, W.subAp, 32, 600, C.paper, sstep((t - T.subA) / 0.7) * fadeOut(B[1]), maxW);
    lines(L.b, W.b1, W.b1p, 34, 600, C.paper, sstep((t - T.b1) / 0.6) * fadeOut(T.b2), maxW);
    lines(L.b, W.b2, W.b2p, 34, 600, C.paper, sstep((t - T.b2) / 0.6) * fadeOut(B[2]), maxW);
    text(W.headC, L.headC[0], L.headC[1], fit(W.headC, L.headC[2], 600, maxW), 600, C.paper, sstep((t - T.headC) / 0.6) * fadeOut(B[3]));
    lines(L.subC, W.subC, W.subCp, 28, 400, C.second, sstep((t - T.subC) / 0.6) * fadeOut(B[3]), maxW);
    lines(L.headD, W.headD, W.headDp, 36, 600, C.paper, sstep((t - T.headD) / 0.6), maxW);

    texture.needsUpdate = true;
    renderer.render(scene, camera);
  }
  function dispose() { if (texture) texture.dispose(); geo.dispose(); mat.dispose(); renderer.dispose(); }
  return { render, dispose };
}

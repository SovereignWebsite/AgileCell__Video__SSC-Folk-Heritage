// How a week runs: a scene block for film 4, "Two teams, one purpose".
// A rail of five steps runs along the top (Ask, Work, Answer, Decide, Report; the person's steps ringed in amber, the
// agents' in blue) and lights step by step while the diagram below shows each one happening:
//   0 to 6.4 s, Ask: a redrawn chat window (labelled "Illustration": its bubbles are bars, never words). One amber light, a
//     person, writes a request; it travels to a clock, where the concierge light rides the hand and picks it up within the
//     hour, then passes it on.
//   6.4 to 11 s, Work: an agent light takes its three written rules (job description, house rules, behaviour policy) and
//     works in one shared tracker (placeholder rows, "Illustration") and one folder, which opens as a sheet is added.
//   11 to 14.6 s, Answer: the result flies back into the chat as a threaded reply with two link marks, and the run log
//     gains a line.
//   14.6 to 18.8 s, Decide: the draft comes to the person, who weighs approve, change and drop and approves; then the person
//     goes on to merge a reviewed pull request (website changes).
//   18.8 to 24 s, Report: the week's days pass to Friday, and the project manager light writes a one-page status, which
//     unfolds (placeholder lines, "Illustration"); the rail closes into a loop: next week.
// People are lights only, and amber is only ever a person. No real chat message, tracker row or status is shown: every
// one is placeholder bars, labelled. A lab scene component (see ../../lab/harness.js): render(t) is a pure function of t;
// randomness is seeded once in create. Words only from film4/claims.md. Uses the film 4 kit in ../tw-team/kit.js. Apache-2.0.
import { PAPER, SECOND, DIM, AMBER, SKY, LILAC, MINT, clamp, sstep, s5, lerp, ramp, prng, rgba, loadFont, grounds,
  glow, drawLight, text, pill, panel, bars, illus, sheet, folder, clock, mark, wrap, measure, stage } from '../tw-team/kit.js';

const SRC = 'https://sevensistersconservatoire.org/get-involved/preparations/how-our-agents-work/';
export const meta = {
  id: 'tw-week',
  title: 'How a week runs: ask, work, answer, decide, report',
  beat: 'A person asks in a redrawn chat (placeholder, labelled) and the concierge picks it up within the hour (0 to 6.4 s); an agent works within its written rules in one tracker and one folder (6.4 to 11 s); it answers in the thread with links and logs its run (11 to 14.6 s); a person approves, changes or drops it and merges a reviewed pull request (14.6 to 18.8 s); every Friday a one-page status (18.8 to 24 s).',
  seconds: 24,
  sources: [
    { claim: 'Claim 2: each agent has a name, a written job description and a schedule; they share one tracker and one folder', url: SRC + '#team', title: 'How our agents work: Part 1, our agent team', publisher: 'Seven Sisters Conservatoire' },
    { claim: "Claim 4: Ask: anyone in the team writes a request in the team's Google Chat; the concierge picks it up within the hour and passes it on", url: SRC, title: 'How our agents work: How a week runs (Ask)', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Claim 5: Work: the agent follows its job description, the house rules and a written behaviour policy', url: SRC, title: 'How our agents work: How a week runs (Work)', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Claim 6: Answer: it replies in the Chat thread with links and adds a line to the run log', url: SRC, title: 'How our agents work: How a week runs (Answer)', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Claim 7: Decide: a person approves, changes or drops the draft; website changes go through a reviewed pull request a person merges', url: SRC, title: 'How our agents work: How a week runs (Decide)', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Claim 8: Report: every Friday the project manager agent writes a one-page status', url: SRC, title: 'How our agents work: How a week runs (Report)', publisher: 'Seven Sisters Conservatoire' },
  ],
};

// The words, exactly, in one place (film4/claims.md, claims 2, 4, 5, 6, 7 and 8).
const STEPS = ['Ask', 'Work', 'Answer', 'Decide', 'Report'];
const PERSON_STEP = [true, false, false, true, false];
const SUB = [
  "Anyone in the team writes a request in the team's Chat",
  'The concierge picks it up within the hour and passes it on',
  'The agent works in one shared tracker and one folder',
  'It replies in the Chat thread with links and adds a line to the run log',
  'A person approves, changes or drops the draft',
  'Every Friday the project manager agent writes a one-page status',
];
const W = { chat: "the team's Chat", concierge: 'concierge', hour: 'within the hour', rules: ['job description', 'house rules', 'behaviour policy'],
  tracker: 'one tracker', folder: 'one folder', log: 'run log', choices: ['approve', 'change', 'drop'], web: 'website changes',
  pr: ['a reviewed pull request', 'a person merges'], friday: 'Friday', pm: 'project manager' };

// When (seconds).
const T = { rail: [-0.6, 0.6], chat: [-0.2, 0.8], req: [1.0, 2.2], toClock: [2.4, 3.4], clockIn: [2.0, 2.8], sweep: [3.0, 5.0], toWork: [5.3, 6.4],
  agent: 6.2, rules: [6.6, 7.0, 7.4], rows: [7.4, 9.6], fold: [9.4, 10.4], toChat: [11.0, 12.1], reply: [12.0, 13.0], logLine: [12.8, 13.6],
  ab: [14.3, 15.1], sheetIn: [14.6, 15.2], weigh: [15.9, 16.45, 17.0], choose: 17.5, prIn: [14.9, 15.5], branch: [16.0, 17.0], toMerge: [17.8, 18.5], merge: [18.4, 18.8],
  bc: [18.8, 19.5], days: [19.3, 19.8], pass: [19.7, 20.9], page: [21.0, 22.0], lines: [21.5, 22.7], loop: [22.6, 23.5], end: 24 };
const subAt = (t) => (t < 3.0 ? 0 : t < 6.4 ? 1 : t < 11 ? 2 : t < 14.6 ? 3 : t < 18.8 ? 4 : 5);
const stepAt = (t) => (t < 6.4 ? 0 : t < 11 ? 1 : t < 14.6 ? 2 : t < 18.8 ? 3 : 4);
const SUB_T = [-0.6, 3.0, 6.4, 11, 14.6, 18.8, 99];

// Layouts in pixels. Nothing in the top 8% or the bottom 26% (captions and the label live there).
const LAY = {
  land: { W: 1280, H: 720,
    rail: { y: 96, x: [240, 440, 640, 840, 1040], lab: 128, px: 28 }, sub: { x: 640, y: 172, px: 30, w: 1160 },
    chat: { x: 60, y: 210, w: 410, h: 312, row: 62, indent: 34 },
    clock: [640, 292, 52], conc: 384, hour: 424, rules: { x: 640, y: [370, 420, 470] }, clockDim: 0.6,
    tracker: { x: 810, y: 210, w: 410, h: 182 }, log: { x: 810, y: 410, w: 152, h: 116 }, folder: { x: 990, y: 410, w: 226, h: 112 },
    dx: 70,
    sheet: { x: 110, y: 212, w: 150, h: 196 }, person: [380, 310], choices: { x: 462, y: [240, 310, 380], w: 222 },
    pr: { x: 780, y: 206, w: 440, h: 214 }, prText: [1000, 456, 492],
    days: { x0: 170, dx: 118, y: 380, lab: 426 }, pmAt: [642, 290], pmPill: [0, -48, 'center'], page: { x: 790, y: 204, w: 280, h: 324 }, tag: [1086, 224, 'left'] },
  port: { W: 720, H: 1280,
    rail: { y: 140, x: [104, 232, 360, 488, 616], lab: 176, px: 26 }, sub: { x: 360, y: 234, px: 30, w: 640 },
    chat: { x: 40, y: 308, w: 640, h: 252, row: 60, indent: 40 },
    clock: [150, 676, 50], conc: 764, hour: 804, rules: { x: 158, y: [646, 696, 746] }, clockDim: 1,
    tracker: { x: 300, y: 600, w: 380, h: 184 }, log: { x: 300, y: 806, w: 164, h: 134 }, folder: { x: 492, y: 812, w: 188, h: 124 },
    dx: 50,
    sheet: { x: 60, y: 330, w: 150, h: 196 }, person: [300, 428], choices: { x: 370, y: [356, 428, 500], w: 300 },
    pr: { x: 40, y: 596, w: 640, h: 220 }, prText: [360, 862, 902],
    days: { x0: 120, dx: 120, y: 330, lab: 376 }, pmAt: [600, 452], pmPill: [-30, 0, 'right'], page: { x: 190, y: 522, w: 340, h: 410 }, tag: [190, 494, 'left'] },
};

// a point along a cubic bezier
const bez = (p, u) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u * u * u * p[3][k]); };

export async function create({ canvas, THREE, reduced }) {
  await loadFont(import.meta.url);
  const S = stage(canvas, THREE), g = S.g, ground = grounds(53);
  const rnd = prng(4122026);
  const motes = []; for (let i = 0; i < 36; i++) motes.push({ x: rnd(), y: rnd(), r: 0.6 + rnd() * 1.4, ph: rnd() * 6.28, sp: 0.2 + rnd() * 0.5 });
  const rowSeeds = [0, 1, 2, 3].map(() => Math.floor(rnd() * 1000));

  // a dashed flow path with a bright head moving along it (k 0..1), and the part already travelled kept as a faint trail
  function flow(p, k, col, a = 1, keep = 1) {
    if (a <= 0.003 || k <= 0) return; const n = 48;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    g.globalAlpha = 0.28 * a * keep; g.strokeStyle = col; g.lineWidth = 2; g.setLineDash([3, 7]);
    g.beginPath(); for (let i = 0; i <= n * k; i++) { const [x, y] = bez(p, i / n); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
    // the comet: a short bright tail behind the head
    for (let j = 0; j < 10; j++) { const u = k - j * 0.012; if (u <= 0) break; const [x, y] = bez(p, u); glow(g, col, x, y, 14 - j, a * (1 - j / 10) * (k < 1 ? 0.8 : 0)); }
    g.restore();
    if (k < 1) { const [x, y] = bez(p, k); glow(g, col, x, y, 26, a); glow(g, PAPER, x, y, 9, a); }
  }

  function render(time, w, h) {
    S.begin(w, h);
    let t = clamp(time, 0, meta.seconds); if (reduced) t = t < 11 ? 10.6 : t < 18.8 ? 18.4 : meta.seconds;
    const port = h > w, L = LAY[port ? 'port' : 'land'];
    g.drawImage(ground[port ? 'port' : 'land'], 0, 0);
    for (const m of motes) glow(g, SECOND, m.x * L.W, (m.y * L.H + t * 6 * m.sp) % L.H, 5 * m.r, 0.07 + 0.04 * Math.sin(t + m.ph));

    // ================= the rail of five steps =================
    const R = L.rail, railA = ramp(t, T.rail[0], T.rail[1]), cur = stepAt(t);
    const stepT = [0, 6.4, 11, 14.6, 18.8, 24];
    // the line between the nodes, filling as the week goes
    const fillX = (() => { const i = cur, u = clamp((t - stepT[i]) / (stepT[i + 1] - stepT[i])); return i < 4 ? lerp(R.x[i], R.x[i + 1], s5(u) * 0.999) : R.x[4]; })();
    g.save(); g.lineCap = 'round';
    g.globalAlpha = 0.3 * railA; g.strokeStyle = SECOND; g.lineWidth = 2; g.beginPath(); g.moveTo(R.x[0], R.y); g.lineTo(lerp(R.x[0], R.x[4], railA), R.y); g.stroke();
    g.globalAlpha = 0.8 * railA; g.strokeStyle = PAPER; g.lineWidth = 2.5; g.beginPath(); g.moveTo(R.x[0], R.y); g.lineTo(Math.max(R.x[0], fillX), R.y); g.stroke();
    g.restore();
    // the loop: Report goes back round to Ask, next week
    const loopK = s5((t - T.loop[0]) / (T.loop[1] - T.loop[0]));
    if (loopK > 0) { g.save(); g.globalAlpha = 0.65; g.strokeStyle = PAPER; g.lineWidth = 2; g.lineCap = 'round'; g.setLineDash([4, 6]);
      const x0 = R.x[4], x1 = R.x[0], hgt = 20, y0 = R.y - 14, n = 40; g.beginPath();
      for (let i = 0; i <= n * loopK; i++) { const u = i / n, x = lerp(x0, x1, u), y = y0 - Math.sin(u * Math.PI) * hgt; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
      if (loopK > 0.97) { g.beginPath(); g.moveTo(x1 + 9, y0 - 10); g.lineTo(x1, y0); g.lineTo(x1 + 12, y0 + 2); g.stroke(); } g.restore(); }
    for (let i = 0; i < 5; i++) { const x = R.x[i], a = railA * ramp(t, T.rail[0] + i * 0.12, T.rail[0] + i * 0.12 + 0.4);
      const done = i < cur || (i === 4 && t > T.loop[0]), on = i === cur, col = PERSON_STEP[i] ? AMBER : SKY;
      if (on) glow(g, col, x, R.y, 34, 0.7 * a);
      g.save(); g.globalAlpha = a; g.fillStyle = done || on ? '#16304a' : '#0e1c2c'; g.beginPath(); g.arc(x, R.y, 11, 0, Math.PI * 2); g.fill();
      g.strokeStyle = col; g.globalAlpha = a * (on ? 1 : done ? 0.85 : 0.45); g.lineWidth = on ? 3 : 2; g.stroke();
      if (done || on) { g.fillStyle = col; g.globalAlpha = a * (on ? 1 : 0.7); g.beginPath(); g.arc(x, R.y, on ? 5 : 4, 0, Math.PI * 2); g.fill(); }
      g.restore();
      text(g, STEPS[i], x, R.lab, R.px, 600, on ? PAPER : done ? SECOND : DIM, a * (on ? 1 : 0.8), 'center'); }

    // the step's line, under the rail
    const si = subAt(t), sA = Math.min(ramp(t, SUB_T[si] + 0.05, SUB_T[si] + 0.5), 1 - ramp(t, SUB_T[si + 1] - 0.3, SUB_T[si + 1])) * ramp(t, -0.3, 0.4);
    const lines = wrap(g, SUB[si], L.sub.px, 400, L.sub.w);
    lines.forEach((ln, j) => text(g, ln, L.sub.x, L.sub.y + j * (L.sub.px + 8), L.sub.px, 400, SECOND, sA, 'center'));

    // ================= stage A: Ask, Work, Answer =================
    const abK = s5((t - T.ab[0]) / (T.ab[1] - T.ab[0])), aA = 1 - abK;
    if (aA > 0.003) {
      g.save(); g.translate(-L.dx * abK, 0);
      const C = L.chat, chatA = ramp(t, T.chat[0], T.chat[1]) * aA;
      // the chat window: a header with its name and the Illustration tag, then rows of bubbles made of bars
      panel(g, C.x, C.y + (1 - chatA) * 16, C.w, C.h, { a: chatA });
      const cy0 = C.y + (1 - chatA) * 16;
      g.save(); g.globalAlpha = chatA * 0.5; g.strokeStyle = 'rgba(196,202,216,0.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(C.x + 1, cy0 + 48); g.lineTo(C.x + C.w - 1, cy0 + 48); g.stroke(); g.restore();
      text(g, W.chat, C.x + 20, cy0 + 25, 26, 600, PAPER, chatA);
      illus(g, C.x + C.w - 14, cy0 + 25, { px: 24, a: chatA, align: 'right' });
      const rowY = (i) => cy0 + 48 + 40 + i * C.row;
      const bubble = (i, x, bw, av, avA, k, seed, links = 0) => { const y = rowY(i);
        if (av) drawLight(g, { x: x - 22, y, r: av === AMBER ? 9 : 7, col: av, a: avA, ring: av === AMBER ? avA * 0.8 : 0, spin: t }); else if (i < 2) { g.save(); g.globalAlpha = chatA * 0.5; g.fillStyle = DIM; g.beginPath(); g.arc(x - 22, y, 7, 0, Math.PI * 2); g.fill(); g.restore(); }
        if (k <= 0) return; const ww = bw * s5(clamp(k * 1.6));
        g.save(); g.globalAlpha = chatA * clamp(k * 3); g.fillStyle = '#1f3c5a'; g.strokeStyle = 'rgba(196,202,216,0.35)'; g.lineWidth = 1;
        g.beginPath(); g.roundRect(x, y - 21, ww, 42, 14); g.fill(); g.stroke(); g.restore();
        if (links) { for (let l = 0; l < links; l++) { const lx = x + 22 + l * (bw / 2 - 6), lk = clamp(k * 2 - 0.6 - l * 0.3);
            mark(g, 'link', lx, y, { s: 0.9, col: SKY, a: chatA * lk, lw: 2 });
            bars(g, lx + 18, y, bw / 2 - 58, 1, { a: 0.6 * chatA, k: lk, seed: seed + l, col: SKY, hgt: 6 }); } }
        else bars(g, x + 14, y - 6, ww - 28, 2, { gap: 13, a: 0.5 * chatA, k: clamp(k * 1.4 - 0.2), seed }); };
      bubble(0, C.x + 52, C.w * 0.52, null, 0, chatA, 5);
      // the request: one amber light, a person, writes it
      const reqA = ramp(t, T.req[0] - 0.4, T.req[0]) * chatA, reqK = clamp((t - T.req[0]) / (T.req[1] - T.req[0]));
      bubble(1, C.x + 52, C.w * 0.66, AMBER, reqA * (1 + 0.3 * Math.sin(t * 3) * (1 - clamp((t - T.req[1]) / 0.6))), reqK, 9);
      // the reply, in the thread under the request: an agent light, two links
      const repK = clamp((t - T.reply[0]) / (T.reply[1] - T.reply[0]));
      if (repK > 0) { const y1 = rowY(1) + 10, y2 = rowY(2); g.save(); g.globalAlpha = chatA * clamp(repK * 3) * 0.6; g.strokeStyle = SECOND; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(C.x + 30, y1 + 4); g.lineTo(C.x + 30, y2 - 10); g.quadraticCurveTo(C.x + 30, y2, C.x + 40, y2); g.stroke(); g.restore(); }
      bubble(2, C.x + 52 + C.indent, C.w * 0.62, repK > 0 ? LILAC : null, chatA * clamp(repK * 3), repK, 21, 2);

      // the clock, with the concierge riding its hand
      const [kx, ky, kr] = L.clock, clockA = (0.3 * ramp(t, 1.0, 1.8) + 0.7 * ramp(t, T.clockIn[0], T.clockIn[1])) * (1 - L.clockDim * ramp(t, 6.2, 6.8)) * aA;
      const sw = 0.62 * s5((t - T.sweep[0]) / (T.sweep[1] - T.sweep[0]));
      clock(g, kx, ky, kr, { a: clockA, sweep: sw, col: SKY });
      const han = -Math.PI / 2 + sw * Math.PI * 2, tipR = kr + 9;
      drawLight(g, { x: kx + Math.cos(han) * tipR, y: ky + Math.sin(han) * tipR, r: 9, col: SKY, a: clockA, pulse: t > T.sweep[1] && t < T.toWork[0] + 0.3 ? 0.8 : 0.2, ring: clockA * 0.7, spin: t });
      const concA = ramp(t, T.clockIn[1] - 0.2, T.clockIn[1] + 0.4) * (1 - ramp(t, 6.2, 6.6)) * aA;
      pill(g, W.concierge, kx, L.conc, { px: 26, col: PAPER, edge: SKY, a: concA });
      text(g, W.hour, kx, L.hour, 26, 400, SECOND, ramp(t, T.sweep[0], T.sweep[0] + 0.6) * (1 - ramp(t, 6.2, 6.6)) * aA, 'center');
      // the agent's three written rules, which come up as the work starts
      const ruleA = (j) => ramp(t, T.rules[j], T.rules[j] + 0.4) * (1 - ramp(t, 10.7, 11.2)) * aA;
      W.rules.forEach((r, j) => { const a = ruleA(j); if (a <= 0) return;
        const y = L.rules.y[j]; const wd = measure(g, r, 26, 600) + 60; const x0 = L.rules.x - wd / 2;
        panel(g, x0, y - 21, wd, 42, { a, r: 10, shadow: false, edge: rgba(LILAC, 0.6) });
        sheet(g, x0 + 10, y - 13, 20, 26, { a, lines: 2, head: false, col: LILAC, seed: 60 + j });
        text(g, r, x0 + 40, y + 1, 26, 600, PAPER, a); });

      // the shared tracker: a header, three columns, four placeholder rows that fill in
      const K = L.tracker, trA = (0.3 * ramp(t, 1.0, 1.8) + 0.7 * ramp(t, 5.6, 6.3)) * aA;
      panel(g, K.x, K.y, K.w, K.h, { a: trA });
      text(g, W.tracker, K.x + 18, K.y + 24, 26, 600, PAPER, trA);
      illus(g, K.x + K.w - 12, K.y + 24, { px: 24, a: trA, align: 'right' });
      const rowH = (K.h - 58) / 4, colX = [K.x + 46, K.x + K.w * 0.5, K.x + K.w * 0.78];
      g.save(); g.globalAlpha = trA * 0.35; g.strokeStyle = 'rgba(196,202,216,0.5)'; g.lineWidth = 1;
      for (let r = 0; r <= 4; r++) { const y = K.y + 50 + r * rowH; g.beginPath(); g.moveTo(K.x + 12, y); g.lineTo(K.x + K.w - 12, y); g.stroke(); }
      for (const cx of colX.slice(1)) { g.beginPath(); g.moveTo(cx - 12, K.y + 50); g.lineTo(cx - 12, K.y + K.h - 8); g.stroke(); } g.restore();
      const rowK = (r) => clamp(((t - T.rows[0]) / (T.rows[1] - T.rows[0])) * 4 - r);
      for (let r = 0; r < 4; r++) { const y = K.y + 50 + (r + 0.5) * rowH, k = r < 2 ? 1 : rowK(r - 2), pre = r < 2;
        // a status dot per row: dim for rows already there, blue for the agent's new ones
        g.save(); g.globalAlpha = trA * (pre ? 0.5 : k); g.fillStyle = pre ? DIM : SKY; g.beginPath(); g.arc(K.x + 26, y, 5, 0, Math.PI * 2); g.fill(); g.restore();
        for (let c = 0; c < 3; c++) bars(g, colX[c], y, (c === 0 ? K.w * 0.5 - 70 : K.w * 0.22), 1, { a: (pre ? 0.3 : 0.6) * trA, k: pre ? 1 : clamp(k * 3 - c), seed: rowSeeds[r] + c, hgt: 6, col: pre ? SECOND : PAPER }); }
      // the run log: earlier lines, then one new line with a tick
      const G = L.log; panel(g, G.x, G.y, G.w, G.h, { a: trA });
      text(g, W.log, G.x + 16, G.y + 24, 26, 600, PAPER, trA);
      const logK = clamp((t - T.logLine[0]) / (T.logLine[1] - T.logLine[0]));
      for (let i = 0; i < 3; i++) { const y = G.y + 56 + i * (port ? 24 : 18); const isNew = i === 2; const k = isNew ? logK : 1; if (k <= 0) continue;
        bars(g, G.x + 34, y, G.w - 52, 1, { a: (isNew ? 0.75 : 0.32) * trA, k, seed: 80 + i, hgt: 5, col: isNew ? MINT : SECOND });
        if (isNew) mark(g, 'tick', G.x + 20, y, { s: 0.5, col: MINT, a: trA * k, lw: 2.2 }); }
      if (logK > 0 && logK < 1) glow(g, MINT, G.x + 20, G.y + 56 + 2 * (port ? 24 : 18), 24, 0.6 * Math.sin(logK * Math.PI));
      // the shared folder, which opens as the agent adds a sheet
      const F = L.folder, opK = s5((t - T.fold[0]) / (T.fold[1] - T.fold[0])) * (1 - s5((t - 10.8) / 0.8));
      folder(g, F.x, F.y, F.w, F.h, { a: trA, open: opK, label: W.folder, px: 26 });

      // the agent: arrives with the request, writes the new rows, files a sheet, then sends the answer back
      const agA = ramp(t, T.agent - 0.3, T.agent + 0.3) * (1 - ramp(t, 13.6, 14.2)) * aA;
      if (agA > 0) {
        const rows = ((t - T.rows[0]) / (T.rows[1] - T.rows[0])) * 2; const rr = clamp(rows, 0, 1.999), ri = Math.floor(rr), rk = rr - ri;
        const rowPos = (i, k) => [lerp(colX[0] - 4, K.x + K.w - 40, k), K.y + 50 + (i + 2 + 0.5) * rowH - 18];
        let ax, ay;
        const home = [K.x - 26, K.y + K.h * 0.5];
        if (t < T.rows[0]) [ax, ay] = home;
        else if (t < T.rows[1]) [ax, ay] = rowPos(ri, rk);
        else if (t < T.fold[0] + 0.5) { const u = s5((t - T.rows[1]) / (T.fold[0] + 0.5 - T.rows[1])); const a0 = rowPos(1, 1), a1 = [F.x + F.w * 0.5, F.y - 18]; ax = lerp(a0[0], a1[0], u); ay = lerp(a0[1], a1[1], u); }
        else { const u = s5((t - (T.fold[0] + 0.5)) / (T.toChat[0] - T.fold[0] - 0.5)); const a0 = [F.x + F.w * 0.5, F.y - 18]; ax = lerp(a0[0], home[0], u); ay = lerp(a0[1], home[1], u); }
        // the rules it follows: fine threads from the three cards to the agent while it works
        for (let j = 0; j < 3; j++) { const a = ruleA(j); if (a <= 0) continue; const y = L.rules.y[j], wd = measure(g, W.rules[j], 26, 600) + 60, rx = L.rules.x + wd / 2;
          g.save(); g.globalAlpha = 0.35 * a; g.strokeStyle = LILAC; g.lineWidth = 1.2; g.setLineDash([2, 5]); g.beginPath(); g.moveTo(rx + 2, y); g.quadraticCurveTo((rx + ax) / 2, y, ax, ay); g.stroke(); g.restore(); }
        drawLight(g, { x: ax, y: ay, r: 11, col: LILAC, a: agA, pulse: t > T.rows[0] && t < T.fold[1] ? 0.5 + 0.3 * Math.sin(t * 8) : 0.2, ring: agA, spin: t * 0.8 });
      }

      // the flows: request to the concierge, the concierge on to the agent, the answer back to the chat thread
      const reqPt = [C.x + 52 + C.w * 0.66, rowY(1)], repPt = [C.x + 52 + C.indent + C.w * 0.62, rowY(2)];
      let P1, P2, P3;
      if (port) {
        P1 = [[C.x + 70, rowY(1) + 24], [C.x + 70, C.y + C.h + 40], [kx, ky - kr - 70], [kx, ky - kr - 14]];
        P2 = [[kx + kr + 14, ky], [kx + kr + 50, ky], [K.x - 60, K.y + K.h * 0.5], [K.x - 26, K.y + K.h * 0.5]];
        P3 = [[K.x - 26, K.y + K.h * 0.5], [K.x - 60, K.y - 40], [repPt[0] + 30, repPt[1] + 80], [repPt[0] + 8, repPt[1] + 18]];
      } else {
        P1 = [[reqPt[0] + 6, reqPt[1]], [reqPt[0] + 70, reqPt[1]], [kx - kr - 70, ky], [kx - kr - 14, ky]];
        P2 = [[kx + kr + 14, ky], [kx + kr + 60, ky], [K.x - 70, K.y + K.h * 0.5], [K.x - 26, K.y + K.h * 0.5]];
        P3 = [[K.x - 26, K.y + K.h * 0.5], [K.x - 90, K.y + K.h + 120], [repPt[0] + 120, repPt[1] + 40], [repPt[0] + 8, repPt[1]]];
      }
      const keepA = (1 - ramp(t, 13.4, 14.2)) * aA;
      flow(P1, s5((t - T.toClock[0]) / (T.toClock[1] - T.toClock[0])), AMBER, aA, keepA);
      flow(P2, s5((t - T.toWork[0]) / (T.toWork[1] - T.toWork[0])), SKY, aA, keepA);
      flow(P3, s5((t - T.toChat[0]) / (T.toChat[1] - T.toChat[0])), LILAC, aA, keepA);
      g.restore();
    }

    // ================= stage B: Decide =================
    const bcK = s5((t - T.bc[0]) / (T.bc[1] - T.bc[0])), bA = abK * (1 - bcK);
    if (bA > 0.003) {
      g.save(); g.translate(L.dx * (1 - abK) - L.dx * bcK, 0);
      // the draft: a sheet that arrives from the agent's side
      const D = L.sheet, shK = s5((t - T.sheetIn[0]) / (T.sheetIn[1] - T.sheetIn[0]));
      sheet(g, D.x - (1 - shK) * 40, D.y, D.w, D.h, { a: bA * shK, lines: 6, rot: -0.02, seed: 101 });
      const chosen = ramp(t, T.choose, T.choose + 0.4);
      if (chosen > 0) { glow(g, MINT, D.x + D.w * 0.75, D.y + D.h * 0.78, 40, 0.5 * chosen * bA); mark(g, 'tick', D.x + D.w * 0.75, D.y + D.h * 0.78, { s: 1.4 + 0.6 * (1 - chosen), col: MINT, a: bA * chosen, lw: 3.2 }); }
      // the person: an amber light, who weighs three choices, then goes to merge
      const [px0, py0] = L.person, P = L.pr;
      const mergePt = [P.x + P.w - 92, P.y + 150];
      const mk = s5((t - T.toMerge[0]) / (T.toMerge[1] - T.toMerge[0]));
      const ppx = lerp(px0, mergePt[0], mk), ppy = lerp(py0, mergePt[1], mk) - Math.sin(mk * Math.PI) * 60;
      // the three choices
      const Cc = L.choices;
      W.choices.forEach((c, j) => { const a = ramp(t, T.sheetIn[0] + 0.3 + j * 0.15, T.sheetIn[0] + 0.7 + j * 0.15) * bA; if (a <= 0) return;
        const y = Cc.y[j], hl = Math.max(0, Math.sin(clamp((t - T.weigh[j]) / 0.55) * Math.PI)) * (1 - chosen), pick = j === 0 ? chosen : 0;
        panel(g, Cc.x, y - 26, Cc.w, 52, { a: a * (1 - 0.45 * chosen * (j ? 1 : 0)), r: 12, shadow: false, edge: pick ? MINT : hl > 0.1 ? PAPER : 'rgba(196,202,216,0.45)' });
        if (hl > 0.01) glow(g, PAPER, Cc.x + 30, y, 30, hl * 0.5 * a);
        mark(g, ['tick', 'pencil', 'cross'][j], Cc.x + 32, y, { s: 0.9, col: pick ? MINT : PAPER, a: a * (1 - 0.45 * chosen * (j ? 1 : 0)), lw: 2.4 });
        text(g, c, Cc.x + 62, y + 1, 28, 600, pick ? PAPER : SECOND, a * (1 - 0.45 * chosen * (j ? 1 : 0))); });
      // threads from the person to the choice being weighed
      const wj = t < T.weigh[1] ? 0 : t < T.weigh[2] ? 1 : 2, wy = chosen > 0.5 || t > T.weigh[2] + 0.55 ? Cc.y[0] : Cc.y[wj];
      const thA = ramp(t, T.weigh[0] - 0.3, T.weigh[0]) * (1 - mk) * bA;
      if (thA > 0) { g.save(); g.globalAlpha = 0.45 * thA; g.strokeStyle = AMBER; g.lineWidth = 1.4; g.setLineDash([2, 6]); g.beginPath(); g.moveTo(ppx, ppy); g.lineTo(Cc.x - 4, wy); g.stroke(); g.restore(); }

      // website changes: a reviewed pull request, merged by the person
      const prA = ramp(t, T.prIn[0], T.prIn[1]) * bA;
      panel(g, P.x, P.y, P.w, P.h, { a: prA });
      text(g, W.web, P.x + 20, P.y + 26, 26, 600, PAPER, prA);
      const my = P.y + 150, bx0 = P.x + 60, bx1 = P.x + P.w - 92, by = P.y + 92, brK = s5((t - T.branch[0]) / (T.branch[1] - T.branch[0])), mgK = s5((t - T.merge[0]) / (T.merge[1] - T.merge[0]));
      if (prA > 0) {
        g.save(); g.globalAlpha = prA; g.lineCap = 'round'; g.lineJoin = 'round';
        // the main line, with its earlier commits
        g.strokeStyle = SECOND; g.lineWidth = 3; g.beginPath(); g.moveTo(P.x + 24, my); g.lineTo(P.x + P.w - 24, my); g.stroke();
        for (const x of [P.x + 34, bx0 - 6]) { g.fillStyle = '#16304a'; g.beginPath(); g.arc(x, my, 7, 0, Math.PI * 2); g.fill(); g.strokeStyle = SECOND; g.lineWidth = 2; g.stroke(); }
        // the branch: up, along with two commits, back down to the merge
        const pts = [[bx0, my], [bx0 + 40, by], [bx1 - 40, by], [bx1, my]];
        const segs = [[pts[0], pts[1]], [pts[1], pts[2]]];
        g.strokeStyle = SKY; g.lineWidth = 3; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
        const k1 = clamp(brK * 3), k2 = clamp(brK * 3 - 1);
        g.lineTo(lerp(pts[0][0], pts[1][0], k1), lerp(pts[0][1], pts[1][1], k1)); if (k2 > 0) g.lineTo(lerp(pts[1][0], pts[2][0], k2), by); g.stroke(); void segs;
        for (const [j, x] of [[0, bx0 + 110], [1, bx0 + 190]]) { const a = clamp(brK * 3 - 1 - j * 0.6); if (a <= 0) continue; g.globalAlpha = prA * a;
          g.fillStyle = '#16304a'; g.beginPath(); g.arc(x, by, 8, 0, Math.PI * 2); g.fill(); g.strokeStyle = SKY; g.lineWidth = 2.4; g.stroke(); }
        // reviewed: a tick on the branch before the merge
        const rvA = clamp(brK * 3 - 2); if (rvA > 0) { g.globalAlpha = prA; mark(g, 'tick', bx1 - 64, by, { s: 0.8, col: MINT, a: prA * rvA, lw: 2.6 }); }
        // the merge: the last stroke down, drawn by the person
        g.globalAlpha = prA; if (mgK > 0) { g.strokeStyle = SKY; g.lineWidth = 3; g.beginPath(); g.moveTo(pts[2][0], by); g.lineTo(lerp(pts[2][0], pts[3][0], mgK), lerp(by, my, mgK)); g.stroke(); }
        else { g.globalAlpha = prA * 0.35 * clamp(brK * 3 - 2); g.setLineDash([4, 5]); g.strokeStyle = SKY; g.lineWidth = 2; g.beginPath(); g.moveTo(pts[2][0], by); g.lineTo(pts[3][0], my); g.stroke(); g.setLineDash([]); }
        g.globalAlpha = prA; g.fillStyle = '#16304a'; g.beginPath(); g.arc(bx1, my, 10, 0, Math.PI * 2); g.fill(); g.strokeStyle = mgK > 0.9 ? PAPER : SECOND; g.lineWidth = 2.4; g.stroke();
        g.restore();
        if (mgK > 0) glow(g, PAPER, bx1, my, 40 * mgK, 0.6 * (1 - mgK * 0.5) * prA);
      }
      text(g, W.pr[0], L.prText[0], L.prText[1], 28, 600, PAPER, ramp(t, T.branch[0] + 0.4, T.branch[0] + 0.9) * bA, 'center');
      text(g, W.pr[1], L.prText[0], L.prText[2], 28, 400, SECOND, ramp(t, T.toMerge[0], T.toMerge[0] + 0.5) * bA, 'center');
      drawLight(g, { x: ppx, y: ppy, r: 15, col: AMBER, a: ramp(t, T.sheetIn[0], T.sheetIn[0] + 0.5) * bA, pulse: 0.3 + 0.2 * Math.sin(t * 2.2), ring: bA, spin: t * 0.5 });
      g.restore();
    }

    // ================= stage C: Report =================
    if (bcK > 0.003) {
      g.save(); g.translate(L.dx * (1 - bcK), 0); const cA = bcK;
      const Dd = L.days, daysA = ramp(t, T.days[0], T.days[1]) * cA, passK = clamp((t - T.pass[0]) / (T.pass[1] - T.pass[0]));
      // the week: five days on a line; a light passes along them to Friday
      g.save(); g.globalAlpha = 0.35 * daysA; g.strokeStyle = SECOND; g.lineWidth = 2; g.beginPath(); g.moveTo(Dd.x0, Dd.y); g.lineTo(Dd.x0 + 4 * Dd.dx, Dd.y); g.stroke();
      g.globalAlpha = 0.8 * daysA; g.strokeStyle = PAPER; g.beginPath(); g.moveTo(Dd.x0, Dd.y); g.lineTo(Dd.x0 + 4 * Dd.dx * s5(passK), Dd.y); g.stroke(); g.restore();
      for (let d = 0; d < 5; d++) { const x = Dd.x0 + d * Dd.dx, fri = d === 4, past = passK * 4 >= d - 0.02;
        g.save(); g.globalAlpha = daysA; g.fillStyle = '#16304a'; g.beginPath(); g.arc(x, Dd.y, fri ? 15 : 9, 0, Math.PI * 2); g.fill();
        g.strokeStyle = fri ? PAPER : SECOND; g.globalAlpha = daysA * (past ? 0.95 : 0.5); g.lineWidth = fri ? 3 : 2; g.stroke(); g.restore(); }
      const fx = Dd.x0 + 4 * Dd.dx, friA = ramp(t, T.pass[1] - 0.1, T.pass[1] + 0.3);
      if (passK > 0 && passK < 1) glow(g, PAPER, Dd.x0 + 4 * Dd.dx * s5(passK), Dd.y, 24, 0.8 * cA);
      if (friA > 0) { glow(g, PAPER, fx, Dd.y, 44, 0.5 * friA * cA); }
      text(g, W.friday, fx, Dd.lab, 28, 600, PAPER, ramp(t, T.days[0] + 0.3, T.days[1] + 0.3) * cA, 'center');
      // the project manager light: rises from Friday and writes the page
      const [mx, my] = L.pmAt, pmA = ramp(t, T.pass[1] - 0.3, T.pass[1] + 0.3) * cA;
      const pg = L.page, pageK = s5((t - T.page[0]) / (T.page[1] - T.page[0])), linesK = clamp((t - T.lines[0]) / (T.lines[1] - T.lines[0]));
      drawLight(g, { x: mx, y: my, r: 12, col: LILAC, a: pmA, pulse: t > T.page[0] && t < T.lines[1] ? 0.5 + 0.3 * Math.sin(t * 8) : 0.2, ring: pmA, spin: t * 0.6 });
      pill(g, W.pm, mx + L.pmPill[0], my + L.pmPill[1], { px: 26, col: PAPER, edge: LILAC, a: pmA, align: L.pmPill[2] });
      if (pageK > 0) { flow([[mx + 16, my], [mx + 60, my], [pg.x - 50, pg.y + 60], [pg.x, pg.y + 60]], clamp(pageK * 1.2), LILAC, cA * (1 - linesK * 0.6), 0.6); }
      // the one-page status: one sheet unfolding from its top edge, headed, with three short sections of placeholder lines
      if (pageK > 0) {
        const hh = pg.h * pageK; g.save(); g.beginPath(); g.rect(pg.x - 10, pg.y - 10, pg.w + 30, hh + 30); g.clip();
        sheet(g, pg.x, pg.y, pg.w, pg.h, { a: cA, lines: 0, head: false });
        g.restore();
        const pad = pg.w * 0.12, secH = (pg.h - 90) / 3;
        g.save(); g.globalAlpha = cA * clamp(pageK * 2 - 1); g.fillStyle = PAPER; g.beginPath(); g.roundRect(pg.x + pad, pg.y + 30, pg.w * 0.55, 10, 4); g.fill(); g.restore();
        for (let sct = 0; sct < 3; sct++) { const y0 = pg.y + 70 + sct * secH, k = clamp(linesK * 3 - sct); if (k <= 0 || y0 > pg.y + hh) continue;
          g.save(); g.globalAlpha = cA * k * 0.8; g.fillStyle = sct === 0 ? MINT : SECOND; g.beginPath(); g.arc(pg.x + pad + 5, y0 + 4, 5, 0, Math.PI * 2); g.fill(); g.restore();
          bars(g, pg.x + pad + 20, y0 + 4, pg.w * 0.4, 1, { a: 0.75 * cA, k, seed: 140 + sct, hgt: 7, col: PAPER });
          bars(g, pg.x + pad, y0 + 30, pg.w - pad * 2, port ? 3 : 2, { a: 0.4 * cA, k, seed: 150 + sct, gap: 17, hgt: 5 }); }
        illus(g, L.tag[0], L.tag[1], { px: 24, a: cA * clamp(pageK * 2 - 0.6), align: L.tag[2] });
      }
      g.restore();
    }
    S.end();
  }
  return { render, dispose: () => S.dispose() };
}

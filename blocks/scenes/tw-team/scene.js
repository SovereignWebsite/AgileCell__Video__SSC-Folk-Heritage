// The first team, and the line it never crosses: a scene block for film 4, "Two teams, one purpose".
// Part 1 (0 to 8 s), the team: one conductor light comes up in the middle; eighteen agent lights arrive one by one round it
// while a count climbs to 18, and each is tied to the conductor by a fine line. Each light then takes its own small job
// card (one job each), the conductor's pulse runs out along the lines, and the three roles film4/claims.md names light
// with their names: concierge, project manager, folk heritage agent. The other fifteen stay unnamed, as the claims do.
// Part 2 (8 to 16 s), the rule: the team draws back and a wall of glass rises. Four marks stand beyond it: an envelope
// (send email), a notice going out (post), a pen and its signature (sign), a coin (pay). For each, a line of light goes
// out from the team, stops at the wall, and a "never" mark closes on it. Then one amber light, a person, comes up on the
// far side and the four marks gather to it: a named person reads, decides and sends.
// People are lights only, and amber is only ever the person. A lab scene component (see ../../lab/harness.js): render(t)
// is a pure function of t; randomness is seeded once in create. Words drawn only from film4/claims.md. Apache-2.0.
import { FONT, PAPER, SECOND, DIM, AMBER, SKY, LILAC, MINT, ROSE, clamp, sstep, s5, lerp, ramp, prng, rgba, loadFont, grounds,
  glow, drawLight, text, pill, sheet, mark, never, measure, stage } from './kit.js';

const SRC = 'https://sevensistersconservatoire.org/get-involved/preparations/how-our-agents-work/';
export const meta = {
  id: 'tw-team',
  title: 'The first team, and the line it never crosses',
  beat: 'Eighteen agent lights gather round a conductor light, each with its own job card, and the three named roles light (0 to 8 s); then a wall of glass: the team reaches for an envelope, a notice, a pen and a coin and is stopped each time, and one amber person-light takes all four (8 to 16 s).',
  seconds: 16,
  sources: [
    { claim: 'Claim 1: 18 named agents, one job each, coordinated by a conductor agent', url: SRC + '#team', title: 'How our agents work: Part 1, our agent team', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Claim 2: each agent is a separate AI session with a name, a written job description and a schedule', url: SRC + '#team', title: 'How our agents work: Part 1, our agent team', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Claim 3: agents never send email, post, sign or pay; a named person reads, decides and sends', url: SRC + '#team', title: 'How our agents work: "0 Messages sent by an agent"', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Claim 4: the concierge picks requests up within the hour and passes them on (the role named)', url: SRC, title: 'How our agents work: How a week runs', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Claim 8: the project manager agent writes a one-page status every Friday (the role named)', url: SRC, title: 'How our agents work: How a week runs', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Claim 13a: the folk heritage agent writes sourced story cards (the role named)', url: SRC, title: 'How our agents work: Part 3, our research becomes their brief', publisher: 'Seven Sisters Conservatoire' },
  ],
};

// The words, exactly, in one place (film4/claims.md, claims 1, 2, 3, 4, 8 and 13a).
const W = {
  count: 'named agents',
  job: 'one job each',
  coord: 'coordinated by a conductor agent',
  conductor: 'conductor',
  never: 'Agents never',
  marks: ['send email', 'post', 'sign', 'pay'],
  person: 'A named person',
  decides: 'reads, decides and sends',
};
// The ring: 18 lights (claim 1). Only roles the claims name carry a name; the slot they sit in is fixed here.
const RING = 18;
const NAMED = { 1: ['concierge', SKY], 9: ['project manager', LILAC], 16: ['folk heritage agent', MINT] };
const MARKS = ['envelope', 'post', 'pen', 'coin'];

// When (seconds).
const T = { cond: [-0.4, 0.6], arrive0: 0.7, step: 0.19, fly: 0.9, cards: [4.3, 5.7], pulse: [5.0, 6.6], names: [5.4, 6.0, 6.6],
  back: [7.8, 9.0], wall: [8.6, 9.6], mark0: 9.3, mstep: 0.62, probe: 0.55, person: [12.2, 13.0], gather: [12.6, 14.0], words: 13.1, end: 16 };

// Layouts in pixels. Nothing in the top 8% or the bottom 26% (captions and the label live there).
const LAY = {
  land: { W: 1280, H: 720, ring: [440, 300, 136], card: 38, lr: 11,
    head: { x: 760, y: 190, big: 124, px: 46, sub: 30, coordY: 404 },
    labels: { 1: [600, 88], 9: [440, 504], 16: [262, 88] },
    back: [290, 318, 0.62], neverHead: [640, 96, 46],
    wall: { x: 550, y0: 150, y1: 500, vertical: true },
    marks: { x: 710, y0: 190, dy: 92, lab: 780, s: 1.05 },
    person: [1070, 300], pr: 22, pText: [1070, 400, 32], dText: [1070, 446, 28] },
  port: { W: 720, H: 1280, ring: [360, 600, 178], card: 44, lr: 12,
    head: { x: 360, y: 160, big: 0, px: 52, sub: 36, coordY: 914 },
    labels: { 1: [530, 330], 9: [360, 850], 16: [190, 330] },
    back: [360, 330, 0.5], neverHead: [360, 140, 46],
    wall: { y: 500, x0: 50, x1: 670, vertical: false },
    marks: { y: 610, x0: 108, dx: 168, lab: 682, s: 1.05 },
    person: [360, 804], pr: 24, pText: [360, 872, 34], dText: [360, 916, 30] },
};

export async function create({ canvas, THREE, reduced }) {
  await loadFont(import.meta.url);
  const S = stage(canvas, THREE), g = S.g, ground = grounds(41);
  const rnd = prng(18122026);
  // each light: where it comes from, its phase of breathing, its colour
  const lights = [];
  for (let i = 0; i < RING; i++) { const named = NAMED[i];
    lights.push({ from: rnd() * Math.PI * 2, dist: 1.9 + rnd() * 0.8, ph: rnd() * 6.28, col: named ? named[1] : (i % 3 === 0 ? LILAC : SKY), named, tw: (rnd() - 0.5) * 0.06 }); }
  const motes = []; for (let i = 0; i < 40; i++) motes.push({ x: rnd(), y: rnd(), r: 0.6 + rnd() * 1.4, ph: rnd() * 6.28, sp: 0.2 + rnd() * 0.5 });

  function render(time, w, h) {
    S.begin(w, h);
    let t = clamp(time, 0, meta.seconds); if (reduced) t = t < 8 ? 7.4 : meta.seconds;
    const port = h > w, L = LAY[port ? 'port' : 'land'];
    g.drawImage(ground[port ? 'port' : 'land'], 0, 0);
    // drifting motes, very faint, for depth
    for (const m of motes) glow(g, SECOND, m.x * L.W, (m.y * L.H + t * 6 * m.sp) % L.H, 5 * m.r, 0.08 + 0.05 * Math.sin(t + m.ph));

    // ---- the ring's place: in the middle for part 1, drawn back for part 2 ----
    const bk = s5((t - T.back[0]) / (T.back[1] - T.back[0]));
    const cx = lerp(L.ring[0], L.back[0], bk), cy = lerp(L.ring[1], L.back[1], bk), sc = lerp(1, L.back[2], bk), R = L.ring[2] * sc;
    const pos = (i, tt) => { const an = -Math.PI / 2 + i * Math.PI * 2 / RING + lights[i].tw; const br = 1 + 0.012 * Math.sin(tt * 1.3 + lights[i].ph);
      return [cx + Math.cos(an) * R * br, cy + Math.sin(an) * R * br, an]; };
    const arrK = (i) => s5((t - (T.arrive0 + i * T.step)) / T.fly);
    let count = 0; for (let i = 0; i < RING; i++) if (t >= T.arrive0 + i * T.step + T.fly * 0.7) count++;

    // the lines from the conductor to each light, and the pulse that runs along them
    const condA = 0.35 + 0.65 * ramp(t, T.cond[0], T.cond[1]);
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let i = 0; i < RING; i++) { const k = arrK(i); if (k <= 0) continue; const [x, y] = pos(i, t);
      const lk = clamp((k - 0.5) / 0.5); g.globalAlpha = 0.22 * lk; g.strokeStyle = SECOND; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(lerp(cx, x, lk), lerp(cy, y, lk)); g.stroke();
      for (const p0 of [T.pulse[0], T.pulse[1]]) { const u = (t - p0) / 0.8; if (u > 0 && u < 1) { const px = lerp(cx, x, u), py = lerp(cy, y, u);
        glow(g, PAPER, px, py, 10 * sc, 0.55 * Math.sin(u * Math.PI)); } } }
    g.restore();

    // one job each: a small card beside every light, outside the ring
    const cardK = (i) => s5((t - T.cards[0] - i * 0.06) / 0.5);
    for (let i = 0; i < RING; i++) { const k = cardK(i) * arrK(i); if (k <= 0) continue; const [x, y, an] = pos(i, t);
      const d = L.card * sc, cw = 22 * sc, ch = 28 * sc, qx = x + Math.cos(an) * d, qy = y + Math.sin(an) * d;
      sheet(g, qx - cw / 2, qy - ch / 2 + (1 - k) * 8, cw, ch, { a: k * 0.95, rot: an * 0.05, lines: 2, head: true, seed: 30 + i }); }

    // the lights
    for (let i = 0; i < RING; i++) { const k = arrK(i); if (k <= 0) continue; const Lt = lights[i]; const [x1, y1] = pos(i, t);
      const x0 = cx + Math.cos(Lt.from) * L.ring[2] * Lt.dist, y0 = cy + Math.sin(Lt.from) * L.ring[2] * Lt.dist;
      const x = lerp(x0, x1, k), y = lerp(y0, y1, k);
      let pulse = 0; for (const p0 of [T.pulse[0], T.pulse[1]]) { const u = t - p0 - 0.75; if (u > 0 && u < 0.6) pulse = Math.max(pulse, Math.sin(u / 0.6 * Math.PI)); }
      const nameIdx = Lt.named ? Object.keys(NAMED).indexOf(String(i)) : -1;
      const lit = nameIdx >= 0 ? ramp(t, T.names[nameIdx], T.names[nameIdx] + 0.5) * (1 - 0.5 * bk) : 0;
      drawLight(g, { x, y, r: L.lr * sc * (1 + 0.25 * lit), col: Lt.col, a: sstep(k * 1.6) * (0.85 + 0.15 * Math.sin(t * 1.7 + Lt.ph)), pulse: Math.max(pulse * 0.8, lit * 0.6), ring: clamp((k - 0.8) / 0.2) * (0.6 + 0.4 * lit), spin: t * 0.4 + Lt.ph }); }

    // the conductor, in the middle
    drawLight(g, { x: cx, y: cy, r: (L.lr + 7) * sc, col: PAPER, a: condA, pulse: Math.max(0, Math.sin(clamp((t - T.pulse[0]) / 0.5) * Math.PI)) + Math.max(0, Math.sin(clamp((t - T.pulse[1]) / 0.5) * Math.PI)), ring: condA, spin: -t * 0.3 });
    // rings going out from the conductor as it coordinates
    for (const p0 of [T.pulse[0], T.pulse[1]]) { const u = (t - p0) / 1.0; if (u > 0 && u < 1) { g.save(); g.globalAlpha = 0.35 * (1 - u); g.strokeStyle = PAPER; g.lineWidth = 1.5;
      g.beginPath(); g.arc(cx, cy, R * u, 0, Math.PI * 2); g.stroke(); g.restore(); } }
    const p1 = 1 - bk;
    pill(g, W.conductor, cx, cy + (port ? 58 : 52) * sc + (1 - sc) * 10, { px: 26, col: PAPER, edge: PAPER, a: ramp(t, 1.0, 1.6) * (1 - ramp(t, 7.6, 8.2)) });

    // the named roles' labels, each in free space, tied to its light by a fine leader line
    for (const [k, [name, col]] of Object.entries(NAMED)) { const i = +k, j = Object.keys(NAMED).indexOf(k); const a = ramp(t, T.names[j], T.names[j] + 0.5) * (1 - ramp(t, 7.6, 8.2));
      if (a <= 0) continue; const [x, y] = pos(i, t), [lx, ly] = L.labels[k];
      const dy = ly < y ? 22 : -22, sx = x + (lx - x) * 0.18, sy = y + (ly - y) * 0.18;
      g.save(); g.globalAlpha = 0.6 * a; g.strokeStyle = col; g.lineWidth = 1.3; g.beginPath(); g.moveTo(sx, sy); g.lineTo(lx, ly + dy * 0.9); g.stroke();
      g.fillStyle = col; g.beginPath(); g.arc(sx, sy, 2.5, 0, Math.PI * 2); g.fill(); g.restore();
      pill(g, name, lx, ly, { px: 26, col: PAPER, edge: col, a }); }

    // ---- the words of part 1 ----
    const H = L.head, aCount = ramp(t, 0.9, 1.5) * p1, aJob = ramp(t, T.cards[0] + 0.2, T.cards[0] + 0.8) * p1, aCo = ramp(t, T.pulse[0], T.pulse[0] + 0.6) * p1;
    // the count climbs as the lights arrive; "named agents" joins it at 18
    const cnt = String(Math.max(1, count)), full = count >= RING ? ramp(t, T.arrive0 + (RING - 1) * T.step + T.fly * 0.7, T.arrive0 + (RING - 1) * T.step + T.fly * 0.7 + 0.5) : 0;
    if (port) {
      const wN = measure(g, '18 ', H.px, 600), wT = wN + measure(g, W.count, H.px, 600), x0 = H.x - wT / 2;
      text(g, cnt, x0 + wN - measure(g, ' ', H.px, 600), H.y, H.px, 600, PAPER, aCount, 'right');
      text(g, W.count, x0 + wN, H.y, H.px, 600, PAPER, aCount * full);
      text(g, W.job, H.x, H.y + 60, H.sub, 400, SECOND, aJob, 'center');
      text(g, W.coord, H.x, H.coordY, 30, 400, SECOND, aCo, 'center');
    } else {
      text(g, cnt, H.x, H.y, H.big, 600, PAPER, aCount);
      text(g, W.count, H.x, H.y + 100, H.px, 600, PAPER, aCount * full);
      text(g, W.job, H.x, H.y + 154, H.sub + 4, 400, SECOND, aJob);
      // a fine rule, then the conductor line
      g.save(); g.globalAlpha = 0.4 * aCo; g.strokeStyle = SECOND; g.lineWidth = 1; g.beginPath(); g.moveTo(H.x, H.coordY - 30); g.lineTo(H.x + 380 * aCo, H.coordY - 30); g.stroke(); g.restore();
      text(g, W.coord, H.x, H.coordY, H.sub - 2, 400, SECOND, aCo);
    }

    // ================= part 2: the line agents never cross =================
    const wallK = s5((t - T.wall[0]) / (T.wall[1] - T.wall[0]));
    if (wallK > 0) {
      const Wl = L.wall; g.save(); g.lineCap = 'round';
      // the wall: a pane of glass, a bright edge drawn up (or across), and fine reflections
      if (Wl.vertical) { const y1 = lerp(Wl.y0, Wl.y1, wallK);
        const lg = g.createLinearGradient(Wl.x - 14, 0, Wl.x + 14, 0); lg.addColorStop(0, 'rgba(196,202,216,0)'); lg.addColorStop(0.5, 'rgba(196,202,216,0.10)'); lg.addColorStop(1, 'rgba(196,202,216,0)');
        g.fillStyle = lg; g.fillRect(Wl.x - 14, Wl.y0, 28, y1 - Wl.y0);
        g.globalAlpha = 0.8; g.strokeStyle = SECOND; g.lineWidth = 2; g.beginPath(); g.moveTo(Wl.x, Wl.y0); g.lineTo(Wl.x, y1); g.stroke();
        g.globalAlpha = 0.25; g.lineWidth = 1; for (let k = 0; k < 6; k++) { const yy = Wl.y0 + 30 + k * 56; if (yy > y1 - 20) break; g.beginPath(); g.moveTo(Wl.x - 8, yy + 14); g.lineTo(Wl.x + 8, yy); g.stroke(); }
      } else { const x1 = lerp(Wl.x0, Wl.x1, wallK);
        const lg = g.createLinearGradient(0, Wl.y - 14, 0, Wl.y + 14); lg.addColorStop(0, 'rgba(196,202,216,0)'); lg.addColorStop(0.5, 'rgba(196,202,216,0.10)'); lg.addColorStop(1, 'rgba(196,202,216,0)');
        g.fillStyle = lg; g.fillRect(Wl.x0, Wl.y - 14, x1 - Wl.x0, 28);
        g.globalAlpha = 0.8; g.strokeStyle = SECOND; g.lineWidth = 2; g.beginPath(); g.moveTo(Wl.x0, Wl.y); g.lineTo(x1, Wl.y); g.stroke();
        g.globalAlpha = 0.25; g.lineWidth = 1; for (let k = 0; k < 10; k++) { const xx = Wl.x0 + 30 + k * 62; if (xx > x1 - 20) break; g.beginPath(); g.moveTo(xx, Wl.y + 8); g.lineTo(xx + 14, Wl.y - 8); g.stroke(); }
      }
      g.restore();
      text(g, W.never, L.neverHead[0], L.neverHead[1], L.neverHead[2], 600, PAPER, ramp(t, T.wall[0], T.wall[1]), 'center');

      // the person, and how far the marks have gathered to them
      const [px, py] = L.person, pA = ramp(t, T.person[0], T.person[1]), gk = s5((t - T.gather[0]) / (T.gather[1] - T.gather[0]));
      for (let m = 0; m < 4; m++) {
        const t0 = T.mark0 + m * T.mstep, aM = ramp(t, t0 - 0.3, t0 + 0.3);
        if (aM <= 0) continue;
        // home position, and gathered position round the person
        const hx = port ? L.marks.x0 + m * L.marks.dx : L.marks.x, hy = port ? L.marks.y : L.marks.y0 + m * L.marks.dy;
        const mx = hx, my = hy;
        // the probe: a line of light from the nearest light in the team towards the wall, stopping there
        const stopX = L.wall.vertical ? L.wall.x - 4 : mx, stopY = L.wall.vertical ? my : L.wall.y + 4;
        let bi = 0, bd = 1e9; for (let i = 0; i < RING; i++) { const [x, y] = pos(i, t); const d = Math.hypot(x - stopX, y - stopY); if (d < bd) { bd = d; bi = i; } }
        const [ax, ay] = pos(bi, t), pk = s5((t - t0) / T.probe), fade = 1 - ramp(t, t0 + T.probe + 0.2, t0 + T.probe + 1.6) * 0.75;
        if (pk > 0) { const ex = lerp(ax, stopX, pk), ey = lerp(ay, stopY, pk);
          g.save(); g.globalCompositeOperation = 'lighter'; for (const [lw, al] of [[7, 0.08], [2, 0.6]]) { g.globalAlpha = al * fade; g.strokeStyle = lights[bi].col; g.lineWidth = lw; g.lineCap = 'round';
            g.beginPath(); g.moveTo(ax, ay); g.lineTo(ex, ey); g.stroke(); } g.restore();
          glow(g, lights[bi].col, ex, ey, 16, 0.8 * fade);
          // the stop: a flash on the glass where it lands
          const hit = t - (t0 + T.probe); if (hit > 0 && hit < 0.6) glow(g, PAPER, stopX, stopY, 26 + 40 * hit, 0.7 * (1 - hit / 0.6)); }
        // the mark, its "never" ring, its words
        const nk = clamp((t - (t0 + T.probe)) / 0.45);
        mark(g, MARKS[m], mx, my, { s: L.marks.s, col: PAPER, a: aM, lw: 2.4 });
        never(g, mx, my, 40 * L.marks.s, nk, aM * (1 - 0.55 * gk));
        if (port) text(g, W.marks[m], mx, L.marks.lab, 28, 600, PAPER, aM, 'center');
        else text(g, W.marks[m], L.marks.lab, my, 30, 600, PAPER, aM);
        // held by the person: a fine amber thread from the person to the mark
        if (gk > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * gk; g.strokeStyle = AMBER; g.lineWidth = 1.4; g.setLineDash([2, 6]);
          const sx = port ? mx : L.marks.lab + measure(g, W.marks[m], 30, 600) + 18, sy = port ? my + 98 : my;
          g.beginPath(); g.moveTo(px, py); g.lineTo(lerp(px, sx, gk), lerp(py, sy, gk)); g.stroke(); g.restore(); }
      }
      drawLight(g, { x: px, y: py, r: L.pr, col: AMBER, a: pA, pulse: 0.3 + 0.2 * Math.sin(t * 2.2), ring: pA, spin: t * 0.5 });
      text(g, W.person, L.pText[0], L.pText[1], L.pText[2], 600, PAPER, ramp(t, T.words, T.words + 0.6), 'center');
      text(g, W.decides, L.dText[0], L.dText[1], L.dText[2], 400, SECOND, ramp(t, T.words + 0.4, T.words + 1.0), 'center');
    }
    S.end();
  }
  return { render, dispose: () => S.dispose() };
}

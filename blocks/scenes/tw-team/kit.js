// The film 4 object kit ("Two teams, one purpose"): crafted Canvas 2D objects for tw-team and tw-week, in the cell's ink
// palette. Re-implemented in the spirit of the sovereign creation film's object kit (drawLight, drawFolder, a gate), not
// copied. Every function is pure: same inputs, same pixels; no Math.random, no Date, no fetch. Sizes are in canvas pixels.
// tw-week imports this file from ../tw-team/kit.js. Apache-2.0. By cl-1.productions.ssc (account A).
export const FONT = '"SSC Inter", Inter, system-ui, sans-serif';
export const PAPER = '#f3ead8', SECOND = '#c4cad8', DIM = '#8d97ab', AMBER = '#ffc857';
// agent lights (cool, in the ink family); amber is only ever a person
export const SKY = '#8fc1e3', LILAC = '#b9bde8', MINT = '#b9d9a8', ROSE = '#e8b4bc';
export const PANEL = '#152a40', PANEL_HI = '#1d3a57', EDGE = '#3c5878';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sstep = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const s5 = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const ramp = (t, a, b) => sstep((t - a) / (b - a));
export const win = (t, a, b, fi = 0.6, fo = 0.5) => Math.min(sstep((t - a) / fi), 1 - sstep((t - (b - fo)) / fo));
export function prng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const rgba = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };
export const font = (px, wt = 400) => `${wt} ${px}px ${FONT}`;

export async function loadFont(base) {
  try { await Promise.all([400, 600].map(async (wt) => { const f = new FontFace('SSC Inter', `url(${new URL(`../newsreel-desk/fonts/inter-latin-${wt}.woff2`, base)}) format("woff2")`, { weight: String(wt) }); await f.load(); document.fonts.add(f); })); } catch (e) { /* system sans */ }
}

// The ink ground, with a soft vignette and fine seeded grain, for both orientations.
export function grounds(seed = 77) {
  const out = {};
  for (const [k, w, h] of [['land', 1280, 720], ['port', 720, 1280]]) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d');
    const lg = q.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, '#0b1420'); lg.addColorStop(0.5, '#12263a'); lg.addColorStop(1, '#0c1826');
    q.fillStyle = lg; q.fillRect(0, 0, w, h);
    const rg = q.createRadialGradient(w / 2, h * 0.42, Math.min(w, h) * 0.18, w / 2, h * 0.42, Math.max(w, h) * 0.75);
    rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(3,6,12,0.55)'); q.fillStyle = rg; q.fillRect(0, 0, w, h);
    // a very faint dot grid: the drawing board the diagram is made on
    q.fillStyle = 'rgba(196,202,216,0.045)';
    for (let y = 18; y < h; y += 36) for (let x = 18; x < w; x += 36) { q.beginPath(); q.arc(x, y, 1.1, 0, Math.PI * 2); q.fill(); }
    const id = q.getImageData(0, 0, w, h), d = id.data, nr = prng(seed + w);
    for (let i = 0; i < d.length; i += 4) { const n = (nr() - 0.5) * 5; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    q.putImageData(id, 0, 0); out[k] = c;
  }
  return out;
}

const SPR = new Map();
export function sprite(hex) {
  if (SPR.has(hex)) return SPR.get(hex);
  const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'); const [r, gg, b] = rgb(hex);
  const gr = q.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.07, `rgba(${Math.min(255, r + 40)},${Math.min(255, gg + 40)},${Math.min(255, b + 40)},1)`);
  gr.addColorStop(0.16, `rgba(${r},${gg},${b},0.55)`); gr.addColorStop(0.4, `rgba(${r},${gg},${b},0.14)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  q.fillStyle = gr; q.fillRect(0, 0, 128, 128); SPR.set(hex, c); return c;
}
export function glow(g, hex, x, y, r, a) {
  if (a <= 0.002 || r <= 0) return; const op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
  g.globalAlpha = clamp(a); g.drawImage(sprite(hex), x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = op;
}

// A light: an agent or, in amber, a person. A bright core, a soft halo, and a thin orbit ring with four ticks.
export function drawLight(g, { x, y, r = 14, col = SKY, a = 1, pulse = 0, ring = 1, spin = 0 }) {
  if (a <= 0.003) return;
  glow(g, col, x, y, r * (4.2 + 1.4 * pulse), a * (0.75 + 0.35 * pulse));
  glow(g, col, x, y, r * 1.8, a);
  if (ring > 0.01) {
    g.save(); g.globalAlpha = a * 0.55 * ring; g.strokeStyle = col; g.lineWidth = 1.3;
    const R = r * 1.9; g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 2; for (let i = 0; i < 4; i++) { const an = spin + i * Math.PI / 2; g.beginPath(); g.moveTo(x + Math.cos(an) * (R - 3), y + Math.sin(an) * (R - 3)); g.lineTo(x + Math.cos(an) * (R + 3), y + Math.sin(an) * (R + 3)); g.stroke(); }
    g.restore();
  }
}

// Text, with a dark shadow so it holds on any ground.
export function text(g, s, x, y, px, wt, col, a, align = 'left') {
  if (a <= 0.003) return; g.save(); g.globalAlpha = clamp(a); g.font = font(px, wt); g.textAlign = align; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(4,8,16,0.9)'; g.shadowBlur = px * 0.45; g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
export function measure(g, s, px, wt = 400) { g.font = font(px, wt); return g.measureText(s).width; }
// A name in a dark pill, with a fine edge in the light's colour.
export function pill(g, s, x, y, { px = 26, col = SECOND, edge = SKY, a = 1, align = 'center', wt = 600 } = {}) {
  if (a <= 0.003) return; const w = measure(g, s, px, wt) + px * 1.0, h = px * 1.55;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  g.save(); g.globalAlpha = clamp(a) * 0.9; g.fillStyle = 'rgba(8,15,26,0.88)'; g.beginPath(); g.roundRect(x0, y - h / 2, w, h, h / 2); g.fill();
  g.globalAlpha = clamp(a) * 0.65; g.strokeStyle = edge; g.lineWidth = 1.3; g.stroke(); g.restore();
  text(g, s, x0 + w / 2, y + 1, px, wt, col, a, 'center');
  return w;
}

// A panel of glass: a soft vertical gradient, a 1 px highlight along the top edge, a faint shadow under it.
export function panel(g, x, y, w, h, { a = 1, r = 14, edge = EDGE, fill = PANEL, hi = PANEL_HI, shadow = true } = {}) {
  if (a <= 0.003) return; g.save(); g.globalAlpha = clamp(a);
  if (shadow) { g.fillStyle = 'rgba(2,5,10,0.45)'; g.filter = 'none'; g.beginPath(); g.roundRect(x + 4, y + 8, w, h, r); g.fill(); }
  const lg = g.createLinearGradient(0, y, 0, y + h); lg.addColorStop(0, hi); lg.addColorStop(1, fill);
  g.fillStyle = lg; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  g.strokeStyle = edge; g.lineWidth = 1.5; g.stroke();
  g.globalAlpha = clamp(a) * 0.5; g.strokeStyle = 'rgba(243,234,216,0.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + r, y + 1.5); g.lineTo(x + w - r, y + 1.5); g.stroke();
  g.restore();
}

// Placeholder bars: stand-ins for words, never words. k (0..1) draws them in from the left.
export function bars(g, x, y, w, n, { gap = 14, hgt = 6, col = SECOND, a = 0.55, k = 1, seed = 1 } = {}) {
  if (a <= 0.003 || k <= 0) return; const r = prng(seed); g.save(); g.fillStyle = col;
  for (let i = 0; i < n; i++) { const L = w * (i === n - 1 ? 0.45 + r() * 0.25 : 0.7 + r() * 0.3), kk = clamp(k * n - i); if (kk <= 0) break;
    g.globalAlpha = a; g.beginPath(); g.roundRect(x, y + i * gap - hgt / 2, L * kk, hgt, hgt / 2); g.fill(); }
  g.restore();
}

// The "Illustration" tag: every redrawn chat, tracker or page that holds placeholders carries it.
export function illus(g, x, y, { px = 24, a = 1, align = 'left', s = 'Illustration' } = {}) {
  if (a <= 0.003) return; const w = measure(g, s, px, 600) + px * 0.9, h = px * 1.45, x0 = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
  g.save(); g.globalAlpha = clamp(a); g.setLineDash([5, 4]); g.strokeStyle = SECOND; g.lineWidth = 1.3; g.beginPath(); g.roundRect(x0, y - h / 2, w, h, 6); g.stroke(); g.restore();
  text(g, s, x0 + w / 2, y + 1, px, 600, SECOND, a * 0.95, 'center');
}

// A sheet of paper seen on the ink ground: a pale edge, a fold at the corner, fine lines (placeholders) inside.
export function sheet(g, x, y, w, h, { a = 1, rot = 0, lines = 5, k = 1, col = PAPER, seed = 3, head = true } = {}) {
  if (a <= 0.003) return; g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot); g.translate(-w / 2, -h / 2); g.globalAlpha = clamp(a);
  const f = Math.min(w, h) * 0.2;
  const outline = (ox, oy) => { g.beginPath(); g.moveTo(ox + 5, oy); g.lineTo(ox + w - f, oy); g.lineTo(ox + w, oy + f); g.lineTo(ox + w, oy + h - 5); g.quadraticCurveTo(ox + w, oy + h, ox + w - 5, oy + h); g.lineTo(ox + 5, oy + h); g.quadraticCurveTo(ox, oy + h, ox, oy + h - 5); g.lineTo(ox, oy + 5); g.quadraticCurveTo(ox, oy, ox + 5, oy); g.closePath(); };
  g.fillStyle = 'rgba(2,5,10,0.4)'; outline(3, 6); g.fill();
  const lg = g.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, '#22405f'); lg.addColorStop(1, '#1a3350'); g.fillStyle = lg;
  outline(0, 0); g.fill();
  g.strokeStyle = rgba(col, 0.75); g.lineWidth = 1.4; g.stroke();
  g.beginPath(); g.moveTo(w - f, 0); g.lineTo(w - f, f); g.lineTo(w, f); g.stroke();
  const pad = w * 0.14;
  if (head) { g.fillStyle = col; g.globalAlpha = clamp(a) * 0.8 * clamp(k * 3); g.beginPath(); g.roundRect(pad, h * 0.16, (w - pad * 2 - f * 0.6) * 0.7, Math.max(4, h * 0.05), 3); g.fill(); }
  g.restore();
  if (lines) { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot); g.translate(-w / 2, -h / 2);
    bars(g, pad, h * (head ? 0.34 : 0.2), w - pad * 2, lines, { gap: (h * (head ? 0.56 : 0.66)) / Math.max(1, lines), hgt: Math.max(3, h * 0.035), a: 0.4 * a, k, seed }); g.restore(); }
}

// A folder: the shared folder. Back panel with its tab, sheets peeking over, a front panel; open (0..1) tilts the front.
export function folder(g, x, y, w, h, { a = 1, open = 0, label = '', px = 24, col = SKY } = {}) {
  if (a <= 0.003) return; g.save(); g.globalAlpha = clamp(a);
  const tabW = w * 0.38, tabH = h * 0.13, r = 10;
  g.fillStyle = 'rgba(2,5,10,0.45)'; g.beginPath(); g.ellipse(x + w / 2, y + h + 8, w * 0.52, 9, 0, 0, Math.PI * 2); g.fill();
  // back panel and tab
  let lg = g.createLinearGradient(0, y, 0, y + h); lg.addColorStop(0, '#1f3d5e'); lg.addColorStop(1, '#14283f'); g.fillStyle = lg;
  g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + tabW - 8, y); g.quadraticCurveTo(x + tabW, y, x + tabW + 6, y + tabH * 0.6); g.lineTo(x + tabW + 12, y + tabH);
  g.lineTo(x + w - r, y + tabH); g.quadraticCurveTo(x + w, y + tabH, x + w, y + tabH + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); g.fill();
  g.strokeStyle = rgba(PAPER, 0.7); g.lineWidth = 1.5; g.stroke();
  g.restore();
  // sheets standing inside
  const rise = 6 + open * h * 0.22;
  for (let i = 0; i < 3; i++) sheet(g, x + w * (0.1 + i * 0.12), y + tabH + h * 0.06 - rise * (1 - i * 0.18) + i * 4, w * 0.62, h * 0.7, { a, rot: (i - 1) * 0.03, lines: 3, seed: 11 + i });
  // front panel, tilting forward as it opens
  g.save(); g.globalAlpha = clamp(a);
  const fy = y + h * (0.34 + open * 0.12), fh = y + h - fy, sk = open * w * 0.04;
  lg = g.createLinearGradient(0, fy, 0, y + h); lg.addColorStop(0, '#27496d'); lg.addColorStop(1, '#183049'); g.fillStyle = lg;
  g.beginPath(); g.moveTo(x - sk + r, fy); g.lineTo(x + w + sk - r, fy); g.quadraticCurveTo(x + w + sk, fy, x + w + sk - 1, fy + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x - sk + 1, fy + r); g.quadraticCurveTo(x - sk, fy, x - sk + r, fy); g.closePath(); g.fill();
  g.strokeStyle = rgba(PAPER, 0.85); g.lineWidth = 1.6; g.stroke();
  g.globalAlpha = clamp(a) * 0.45; g.strokeStyle = rgba(PAPER, 0.8); g.lineWidth = 1; g.beginPath(); g.moveTo(x - sk + r + 2, fy + 2.5); g.lineTo(x + w + sk - r - 2, fy + 2.5); g.stroke();
  g.restore();
  if (label) text(g, label, x + w / 2, fy + fh * 0.52, px, 600, PAPER, a * 0.92, 'center');
}

// A clock face for "within the hour": sixty minute ticks, an arc that sweeps up to `sweep` (0..1 of an hour), one hand.
export function clock(g, x, y, r, { a = 1, sweep = 0, col = SKY } = {}) {
  if (a <= 0.003) return; g.save(); g.globalAlpha = clamp(a);
  const lg = g.createRadialGradient(x, y - r * 0.4, r * 0.1, x, y, r); lg.addColorStop(0, '#20405f'); lg.addColorStop(1, '#13263b');
  g.fillStyle = lg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.strokeStyle = rgba(PAPER, 0.8); g.lineWidth = 1.6; g.stroke();
  for (let i = 0; i < 60; i++) { const an = -Math.PI / 2 + i * Math.PI / 30, big = i % 5 === 0, r0 = r - (big ? 11 : 6);
    g.globalAlpha = clamp(a) * (big ? 0.8 : 0.35); g.strokeStyle = PAPER; g.lineWidth = big ? 2 : 1;
    g.beginPath(); g.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); g.lineTo(x + Math.cos(an) * (r - 3), y + Math.sin(an) * (r - 3)); g.stroke(); }
  if (sweep > 0) { g.globalAlpha = clamp(a) * 0.9; g.strokeStyle = col; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y, r + 9, -Math.PI / 2, -Math.PI / 2 + sweep * Math.PI * 2); g.stroke();
    g.globalAlpha = clamp(a) * 0.12; g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r - 12, -Math.PI / 2, -Math.PI / 2 + sweep * Math.PI * 2); g.closePath(); g.fill(); }
  const an = -Math.PI / 2 + sweep * Math.PI * 2; g.globalAlpha = clamp(a); g.strokeStyle = PAPER; g.lineWidth = 2.4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * (r - 16), y + Math.sin(an) * (r - 16)); g.stroke();
  g.fillStyle = PAPER; g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI * 2); g.fill();
  g.restore();
}

// ---- marks: line drawings centred on (0, 0), about 1 unit = 1 px; drawn with the current stroke and fill ----
export const MARK = {
  // an envelope: body, flap, the seam lines, a small seal on the flap's point
  envelope(g) { g.beginPath(); g.roundRect(-34, -23, 68, 46, 5); g.stroke();
    g.beginPath(); g.moveTo(-32, -20); g.lineTo(0, 4); g.lineTo(32, -20); g.stroke();
    g.save(); g.globalAlpha *= 0.55; g.lineWidth *= 0.7; g.beginPath(); g.moveTo(-32, 20); g.lineTo(-10, -3); g.moveTo(32, 20); g.lineTo(10, -3); g.stroke(); g.restore();
    g.beginPath(); g.arc(0, 4, 4.5, 0, Math.PI * 2); g.fill(); },
  // a post: a notice pinned up, with lines, and signal arcs going out to the public
  post(g) { g.beginPath(); g.roundRect(-30, -22, 44, 50, 4); g.stroke();
    g.beginPath(); g.arc(-8, -22, 4.5, 0, Math.PI * 2); g.fill();
    g.save(); g.globalAlpha *= 0.6; g.lineWidth *= 0.8; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-22, -6 + i * 9); g.lineTo(i === 3 ? -6 : 6, -6 + i * 9); g.stroke(); } g.restore();
    for (let i = 0; i < 3; i++) { g.save(); g.globalAlpha *= 1 - i * 0.25; g.beginPath(); g.arc(18, 0, 8 + i * 8, -0.7, 0.7); g.stroke(); g.restore(); } },
  // a pen: a fountain pen's body and nib, and the line of a signature it has just written
  pen(g) { g.save(); g.rotate(-0.72); g.beginPath(); g.roundRect(-8, -34, 16, 40, 4); g.stroke();
    g.beginPath(); g.moveTo(-8, 6); g.lineTo(-6, 16); g.lineTo(0, 30); g.lineTo(6, 16); g.lineTo(8, 6); g.stroke();
    g.beginPath(); g.moveTo(0, 30); g.lineTo(0, 17); g.stroke(); g.beginPath(); g.arc(0, 16, 2, 0, Math.PI * 2); g.fill();
    g.save(); g.globalAlpha *= 0.55; g.beginPath(); g.moveTo(-8, -22); g.lineTo(8, -22); g.stroke(); g.restore(); g.restore();
    g.save(); g.globalAlpha *= 0.75; g.beginPath(); g.moveTo(-36, 28); g.bezierCurveTo(-30, 14, -24, 34, -18, 24); g.bezierCurveTo(-14, 18, -10, 30, -4, 26); g.lineTo(6, 26); g.stroke(); g.restore(); },
  // a coin: a milled edge, an inner ring, a second coin behind it
  coin(g) { g.save(); g.globalAlpha *= 0.55; g.beginPath(); g.ellipse(10, 6, 22, 22, 0, -0.9, 2.4); g.stroke(); g.restore();
    g.beginPath(); g.arc(-4, -2, 24, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(-4, -2, 16, 0, Math.PI * 2); g.stroke();
    g.save(); g.globalAlpha *= 0.55; g.lineWidth *= 0.7; for (let i = 0; i < 28; i++) { const an = i * Math.PI * 2 / 28; g.beginPath(); g.moveTo(-4 + Math.cos(an) * 20, -2 + Math.sin(an) * 20); g.lineTo(-4 + Math.cos(an) * 23, -2 + Math.sin(an) * 23); g.stroke(); } g.restore();
    g.beginPath(); g.moveTo(-4, -10); g.lineTo(4, -2); g.lineTo(-4, 6); g.lineTo(-12, -2); g.closePath(); g.stroke(); g.beginPath(); g.arc(-4, -2, 2, 0, Math.PI * 2); g.fill(); },
  tick(g) { g.beginPath(); g.moveTo(-14, 0); g.lineTo(-4, 10); g.lineTo(15, -11); g.stroke(); },
  cross(g) { g.beginPath(); g.moveTo(-11, -11); g.lineTo(11, 11); g.moveTo(11, -11); g.lineTo(-11, 11); g.stroke(); },
  pencil(g) { g.save(); g.rotate(0.78); g.beginPath(); g.moveTo(-5, -18); g.lineTo(5, -18); g.lineTo(5, 10); g.lineTo(0, 19); g.lineTo(-5, 10); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(-5, -12); g.lineTo(5, -12); g.stroke(); g.restore(); },
  // a link: two interlocking rounded links
  link(g) { g.save(); g.rotate(-0.7); g.beginPath(); g.roundRect(-15, -5.5, 17, 11, 5.5); g.stroke(); g.beginPath(); g.roundRect(-2, -5.5, 17, 11, 5.5); g.stroke(); g.restore(); },
};
export function mark(g, id, x, y, { s = 1, col = PAPER, a = 1, lw = 2.2, glowA = 0.5 } = {}) {
  if (a <= 0.003) return; g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = clamp(a); g.strokeStyle = col; g.fillStyle = col;
  g.lineWidth = lw / s; g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = rgba(col, glowA); g.shadowBlur = 8; MARK[id](g); g.restore();
}

// A "never" mark: a ring and a slash drawn in (k 0..1), in paper, with a dark under-stroke so it reads on any object.
export function never(g, x, y, r, k, a = 1) {
  if (a <= 0.003 || k <= 0) return; g.save(); g.globalAlpha = clamp(a); g.lineCap = 'round';
  const ringK = clamp(k / 0.6), slashK = clamp((k - 0.5) / 0.5);
  for (const [lw, col] of [[8, 'rgba(6,11,20,0.9)'], [3, ROSE]]) { g.strokeStyle = col; g.lineWidth = lw;
    g.beginPath(); g.arc(x, y, r, -Math.PI * 0.75, -Math.PI * 0.75 + ringK * Math.PI * 2); g.stroke();
    if (slashK > 0) { const d = r * 0.7071; g.beginPath(); g.moveTo(x - d, y - d); g.lineTo(x - d + 2 * d * slashK, y - d + 2 * d * slashK); g.stroke(); } }
  g.restore();
}

// Word-wrap helper.
export function wrap(g, s, px, wt, maxW) { g.font = font(px, wt); const out = []; let cur = '';
  for (const w of s.split(' ')) { const t = cur ? cur + ' ' + w : w; if (cur && g.measureText(t).width > maxW) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out; }

// Make the three.js plumbing shared by both scenes: one 2D canvas shown as a full-frame texture.
export function stage(canvas, THREE) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false }); renderer.setPixelRatio(1);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pic = document.createElement('canvas'); pic.width = 1280; pic.height = 720; const g = pic.getContext('2d');
  let texture = new THREE.CanvasTexture(pic); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter;
  const geo = new THREE.PlaneGeometry(2, 2), mat = new THREE.MeshBasicMaterial({ map: texture, depthTest: false, depthWrite: false });
  scene.add(new THREE.Mesh(geo, mat));
  return {
    g, pic,
    begin(w, h) { if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false); renderer.setViewport(0, 0, w, h);
      const W = h > w ? 720 : 1280, H = h > w ? 1280 : 720; if (pic.width !== W || pic.height !== H) { pic.width = W; pic.height = H; texture.dispose(); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.filter = 'none'; g.setLineDash([]); },
    end() { g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; texture.needsUpdate = true; renderer.render(scene, camera); },
    dispose() { texture.dispose(); geo.dispose(); mat.dispose(); renderer.dispose(); },
  };
}

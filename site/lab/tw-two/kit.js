// tw-kit: the objects film 4's scenes draw (the repository folder, an agent light, a key card with its identicon, a signed
// commit chip, the approval gate, a page, the board), in this cell's ink palette. Re-implemented after the sovereign
// creation film's object kit (sc-kit, by c.productions): the same idea of layered, lit objects made from real data, drawn
// afresh for this cell. Every function draws on a 2D context the scene owns, in design pixels, takes an `alpha`, and is
// pure (texture comes from a seeded hash, never Math.random, Date or fetch). tw-two and tw-close each carry a copy, so
// either block can be taken alone. Apache-2.0. By cl-1.productions.ssc (account A), for film 4.

export const FONT = '"SSC Inter", Inter, system-ui, sans-serif';
export const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace';
// The ink family: navy grounds, paper words, silver second words, mint for signed things only, amber for people only.
export const C = {
  navy: '#0b1420', deep: '#12263a', panel: '#15293f', panelHi: '#22405f', edge: '#3b5470',
  paper: '#f3ead8', second: '#c4cad8', amber: '#ffc857', mint: '#8fd3b2',
  first: '#e8a98f', studio: '#9db7e8', glass: '#b8c6dc',
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

/** seed(str) -> a PRNG () => [0,1): the same string always gives the same sequence. */
export function seed(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = (Math.imul(h ^ (h >>> 16), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function roundRect(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function poly(ctx, pts, r) {
  const n = pts.length, mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], m0 = mid(pts[n - 1], pts[0]);
  ctx.beginPath(); ctx.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) { const p = pts[i], m = mid(p, pts[(i + 1) % n]); ctx.arcTo(p[0], p[1], m[0], m[1], Array.isArray(r) ? r[i] : r); }
  ctx.closePath();
}
function txt(ctx, s, x, y, size, col, o = {}) {
  ctx.font = `${o.w || 400} ${size}px ${o.mono ? MONO : FONT}`; ctx.textAlign = o.al || 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function grain(ctx, key, x0, y0, w, h, a) {
  const r = seed(key), m = Math.min(a, 0.035);
  for (let i = 0; i < Math.round(w * h / 420); i++) { const k = r(), v = r() < 0.5; ctx.fillStyle = v ? `rgba(255,248,232,${(m * (0.5 + 0.5 * k)).toFixed(3)})` : `rgba(4,9,16,${(m * (0.6 + 0.4 * k)).toFixed(3)})`; ctx.fillRect(Math.round(x0 + r() * w), Math.round(y0 + r() * h), r() < 0.5 ? 2 : 1, r() < 0.5 ? 2 : 1); }
}
export function groundShadow(ctx, cx, cy, rx, ry, a) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx); g.addColorStop(0, `rgba(2,6,12,${a})`); g.addColorStop(0.55, `rgba(2,6,12,${a * 0.45})`); g.addColorStop(1, 'rgba(2,6,12,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore();
}
function tick(ctx, cx, cy, r, col, lw = 2) {
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(cx - r * 0.42, cy + r * 0.04); ctx.lineTo(cx - r * 0.1, cy + r * 0.36); ctx.lineTo(cx + r * 0.46, cy - r * 0.32); ctx.stroke();
}
/** seal(ctx, x, y, r, alpha): the mint circled tick that marks a signed thing. */
export function seal(ctx, x, y, r, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = 'rgba(10,30,30,0.9)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.fillStyle = rgba(C.mint, 0.2); ctx.fill(); ctx.strokeStyle = C.mint; ctx.lineWidth = Math.max(1.5, r * 0.12); ctx.beginPath(); ctx.arc(x, y, r - 0.75, 0, 7); ctx.stroke();
  tick(ctx, x, y, r, C.mint, Math.max(1.6, r * 0.17)); ctx.restore();
}

// ------------------------------------------------------------------------------------------------------------ identicon
function hexBits(fp) {
  const hex = String(fp).replace(/^sha256:/, '').replace(/[^0-9a-f]/gi, '').toLowerCase().padEnd(16, '0'), bits = [];
  for (const ch of hex) { const v = parseInt(ch, 16); bits.push((v >> 3) & 1, (v >> 2) & 1, (v >> 1) & 1, v & 1); }
  return bits;
}
/** identicon(fp) -> 25 booleans, 5x5 row-major, mirrored left to right; 15 free cells from the fingerprint's first hex bits. */
export function identicon(fp) {
  const b = hexBits(fp), out = new Array(25).fill(false);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { const on = !!b[r * 3 + c]; out[r * 5 + c] = on; out[r * 5 + 4 - c] = on; }
  if (!out.some(Boolean)) out[12] = true;
  return out;
}
const shades = (fp) => { const b = hexBits(fp).slice(15), s = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) s[r * 5 + c] = s[r * 5 + 4 - c] = b[r * 3 + c] ? 1 : 0.6; return s; };
/** drawIdenticon(ctx, {x, y, size, fp, color, alpha, plate}): x, y = top left. plate draws the dark rounded tile behind it. */
export function drawIdenticon(ctx, o) {
  const { x, y, size, fp, color = C.mint, alpha = 1, plate = true } = o, pad = Math.max(2, Math.round(size * 0.1)), cell = (size - 2 * pad) / 5, id = identicon(fp), sd = shades(fp);
  ctx.save(); ctx.globalAlpha *= alpha;
  if (plate) { roundRect(ctx, x, y, size, size, Math.max(3, size * 0.14)); ctx.fillStyle = '#0a1622'; ctx.fill(); ctx.strokeStyle = rgba(color, 0.55); ctx.lineWidth = 1.25; roundRect(ctx, x + 0.5, y + 0.5, size - 1, size - 1, Math.max(3, size * 0.14)); ctx.stroke(); }
  for (let i = 0; i < 25; i++) if (id[i]) { const cx = x + pad + (i % 5) * cell, cy = y + pad + Math.floor(i / 5) * cell; ctx.fillStyle = rgba(color, sd[i]); roundRect(ctx, cx + 0.6, cy + 0.6, cell - 1.2, cell - 1.2, Math.min(2.5, cell * 0.2)); ctx.fill(); }
  ctx.restore();
}

// ------------------------------------------------------------------------------------------------------------ light
/** drawLight(ctx, {x, y, r, color, alpha, pulse, phase, ring}): an agent (or, in amber, a person) as a light: a soft halo, a bright
 *  core with a white heart, two thin halo rings and, if ring, an orbit with four ticks turned by phase. */
export function drawLight(ctx, o) {
  const { x, y, r = 10, color = C.studio, alpha = 1, pulse = 0, phase = 0, ring = true } = o, p = clamp(pulse);
  if (alpha <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  const R3 = r * (3.8 + 1.2 * p), halo = ctx.createRadialGradient(x, y, 0, x, y, R3);
  halo.addColorStop(0, rgba(color, 0.5 + 0.35 * p)); halo.addColorStop(0.3, rgba(color, 0.16 + 0.18 * p)); halo.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, R3, 0, 7); ctx.fill();
  ctx.strokeStyle = rgba(color, 0.32 + 0.3 * p); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * 1.75, 0, 7); ctx.stroke();
  if (ring) {
    const ro = r * 2.9; ctx.strokeStyle = rgba(color, 0.45); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, ro, 0, 7); ctx.stroke();
    ctx.lineWidth = 1.8; for (let i = 0; i < 4; i++) { const a = phase + i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); ctx.beginPath(); ctx.moveTo(x + c * (ro - 4), y + s * (ro - 4)); ctx.lineTo(x + c * (ro + 4), y + s * (ro + 4)); ctx.stroke(); }
  }
  const core = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, 0, x, y, r); core.addColorStop(0, '#ffffff'); core.addColorStop(0.5, color); core.addColorStop(1, rgba(color, 0.85));
  ctx.fillStyle = core; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(x, y, r * 0.4, 0, 7); ctx.fill();
  ctx.restore();
}
/** namePill(ctx, {x, y, name, color, size, al, alpha}): the agent's name in a dark pill with its colour dot; al 'left' | 'right' | 'center' anchors at x. Returns the width. */
export function namePill(ctx, o) {
  const { x, y, name, color = C.studio, size = 24, al = 'left', alpha = 1 } = o;
  if (alpha <= 0.003) return 0;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `500 ${size}px ${MONO}`;
  const tw = ctx.measureText(name).width, ph = Math.round(size * 1.6), pw = Math.round(tw + size * 1.55), px = Math.round(al === 'left' ? x : al === 'right' ? x - pw : x - pw / 2), py = Math.round(y - ph / 2);
  roundRect(ctx, px, py, pw, ph, ph / 2); ctx.fillStyle = 'rgba(7,14,24,0.92)'; ctx.fill(); ctx.strokeStyle = C.edge; ctx.lineWidth = 1.5; roundRect(ctx, px + 0.75, py + 0.75, pw - 1.5, ph - 1.5, ph / 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,248,232,0.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px + ph / 2, py + 3.5); ctx.lineTo(px + pw - ph / 2, py + 3.5); ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(px + size * 0.62, y, size * 0.17, 0, 7); ctx.fill();
  txt(ctx, name, px + size * 1.05, y + 1, size, C.paper, { mono: 1, w: 500 });
  ctx.restore(); return pw;
}

// ------------------------------------------------------------------------------------------------------------ folder
/** drawFolder(ctx, {x, y, w, h, label, sheets, open, signed, alpha, glow}): the repository. x, y = centre of the body (the tab
 *  stands 34 px above it). Back panel with its tab and label (mono), paper sheets inside with the real file names, a front
 *  panel with a seam and a plate; signed puts a mint seam on the tab and a seal on the front. glow 0..1 lights it from inside. */
export function drawFolder(ctx, o) {
  const { x, y, w, h, label = '', sheets = [], open = 0, signed = false, alpha = 1, glow = 0, plate = '' } = o, op = clamp(open);
  if (alpha <= 0.003) return {};
  const L = Math.round(x - w / 2), R = L + w, T = Math.round(y - h / 2), B = T + h, tabH = 34, bw = 8, fs = 22;
  ctx.save(); ctx.globalAlpha *= alpha;
  groundShadow(ctx, x + w * 0.04, B + 10, w * 0.62, 16, 0.6);
  const tx0 = L + 16, tabRoom = w - 16 - 2 * tabH - 16 - 36; let lfs = fs; ctx.font = `500 ${lfs}px ${MONO}`; while (lfs > 14 && ctx.measureText(label).width > tabRoom) { lfs--; ctx.font = `500 ${lfs}px ${MONO}`; }
  const tabW = Math.round(Math.max(90, ctx.measureText(label).width + 36)), tabR = Math.min(R - tabH - 16, tx0 + tabH + tabW);
  const backPts = [[L, B], [L, T], [tx0, T], [tx0 + tabH, T - tabH], [tabR, T - tabH], [tabR + tabH, T], [R, T], [R, B]], backR = [12, 12, 6, 7, 7, 6, 12, 12];
  const gb = ctx.createLinearGradient(0, T - tabH, 0, B); gb.addColorStop(0, '#24445f'); gb.addColorStop(0.3, '#183248'); gb.addColorStop(1, '#0f2133');
  poly(ctx, backPts, backR); ctx.fillStyle = gb; ctx.fill();
  ctx.save(); poly(ctx, backPts, backR); ctx.clip(); grain(ctx, 'back' + label, L, T - tabH, w, h + tabH, 0.026);
  const pocket = ctx.createLinearGradient(0, T, 0, T + h * 0.4); pocket.addColorStop(0, 'rgba(2,8,16,0.55)'); pocket.addColorStop(1, 'rgba(2,8,16,0.1)');
  ctx.fillStyle = pocket; roundRect(ctx, L + bw - 1, T + 3, w - 2 * bw + 2, h - 3, 6); ctx.fill();
  if (glow > 0) { const gg = ctx.createRadialGradient(x, T + h * 0.3, 0, x, T + h * 0.3, w * 0.6); gg.addColorStop(0, rgba(C.paper, 0.22 * glow)); gg.addColorStop(1, rgba(C.paper, 0)); ctx.fillStyle = gg; ctx.fillRect(L, T - tabH, w, h + tabH); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,248,232,0.32)'; ctx.lineWidth = 1; ctx.beginPath();
  ctx.moveTo(tx0 + tabH + 6, T - tabH + 3.5); ctx.lineTo(tabR - 5, T - tabH + 3.5); ctx.moveTo(tabR + tabH + 8, T + 3.5); ctx.lineTo(R - 12, T + 3.5); ctx.moveTo(L + 12, T + 3.5); ctx.lineTo(tx0 - 4, T + 3.5); ctx.stroke();
  txt(ctx, label, tx0 + tabH / 2 + 12, T - tabH / 2 + 1, lfs, 'rgba(243,234,216,0.94)', { mono: 1, w: 500 });
  // the sheets, each a little turned, the front one with its file name
  const frontTop = Math.round(T + h * (0.5 + 0.18 * op)), lastTop = Math.max(T + 12, frontTop - 32), n = clamp(Math.min(sheets.length || 3, Math.floor((lastTop - T - 6) / 27) + 1), 1, 4), rng = seed('sheets' + sheets.join('|'));
  ctx.save(); poly(ctx, backPts, backR); ctx.clip();
  for (let i = 0; i < n; i++) {
    const u = n > 1 ? i / (n - 1) : 1, sw = w * (0.74 + 0.07 * rng()), cx = x + (rng() - 0.5) * w * 0.07, top = Math.round(T + 6 + (lastTop - T - 6) * u), rot = -0.035 + rng() * 0.06, name = sheets[n - 1 - i] || '', r = seed('p' + i + name);
    ctx.save(); ctx.translate(cx, top); ctx.rotate(rot); ctx.shadowColor = 'rgba(2,8,16,0.5)'; ctx.shadowBlur = 6; ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 1;
    const pg = ctx.createLinearGradient(0, 0, 0, h); pg.addColorStop(0, '#efe6d2'); pg.addColorStop(1, '#cfc6b2'); roundRect(ctx, -sw / 2, 0, sw, h + 30, 3); ctx.fillStyle = pg; ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(11,20,32,0.4)'; ctx.lineWidth = 1; roundRect(ctx, -sw / 2 + 0.5, 0.5, sw - 1, h + 30, 3); ctx.stroke();
    let ty = 8; if (name) { txt(ctx, name, -sw / 2 + 12, ty + 11, 20, '#14283c', { mono: 1, w: 600 }); ty += 26; }
    else { ctx.fillStyle = 'rgba(20,40,60,0.45)'; roundRect(ctx, -sw / 2 + 11, ty + 2, sw * (0.22 + 0.15 * r()), 5, 2); ctx.fill(); ty += 16; }
    for (let k = 0; k < 8; k++) { ctx.fillStyle = 'rgba(20,40,60,0.26)'; roundRect(ctx, -sw / 2 + 11, ty + k * 9.5, (sw - 22) * (k % 4 === 3 ? 0.45 : 0.62 + 0.36 * r()), 3.4, 1.7); ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
  const ao = ctx.createLinearGradient(0, frontTop - 16, 0, frontTop); ao.addColorStop(0, 'rgba(2,8,16,0)'); ao.addColorStop(1, 'rgba(2,8,16,0.5)'); ctx.fillStyle = ao; ctx.fillRect(L + bw, frontTop - 16, w - 2 * bw, 16);
  // the front panel
  const fx = Math.round(10 * op), fL = L + bw, fR = R - bw, frontPts = [[fL - fx, frontTop], [fR + fx, frontTop], [fR, B], [fL, B]];
  const gf = ctx.createLinearGradient(0, frontTop, 0, B); gf.addColorStop(0, '#264a68'); gf.addColorStop(0.5, '#1d3a55'); gf.addColorStop(1, '#173049');
  poly(ctx, frontPts, 12); ctx.fillStyle = gf; ctx.fill();
  ctx.save(); poly(ctx, frontPts, 12); ctx.clip(); grain(ctx, 'front' + label, fL - fx, frontTop, fR - fL + 2 * fx, B - frontTop, 0.026);
  const inner = ctx.createLinearGradient(0, B - 24, 0, B); inner.addColorStop(0, 'rgba(2,8,16,0)'); inner.addColorStop(1, 'rgba(2,8,16,0.42)'); ctx.fillStyle = inner; ctx.fillRect(fL - fx, B - 24, fR - fL + 2 * fx, 24);
  const fh = B - frontTop;
  if (fh > 50) {
    ctx.strokeStyle = 'rgba(2,8,16,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(fL + 16, frontTop + 14.5); ctx.lineTo(fR - 16, frontTop + 14.5); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,232,0.24)'; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(fL + 16, frontTop + 13.5); ctx.lineTo(fR - 16, frontTop + 13.5); ctx.stroke(); ctx.setLineDash([]);
    if (plate) { ctx.font = `500 20px ${MONO}`; const pw = Math.round(ctx.measureText(plate).width + 30), ph = 36, px = fL + 18, py = B - ph - 16;
      ctx.fillStyle = 'rgba(2,8,16,0.32)'; roundRect(ctx, px, py, pw, ph, 6); ctx.fill(); ctx.strokeStyle = 'rgba(255,248,232,0.2)'; ctx.lineWidth = 1; roundRect(ctx, px + 0.5, py + 0.5, pw - 1, ph - 1, 6); ctx.stroke();
      txt(ctx, plate, px + 15, py + ph / 2 + 1, 20, 'rgba(243,234,216,0.88)', { mono: 1, w: 500 }); }
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,248,232,0.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(fL - fx + 13, frontTop + 3.5); ctx.lineTo(fR + fx - 13, frontTop + 3.5); ctx.stroke();
  ctx.strokeStyle = 'rgba(243,234,216,0.85)'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; poly(ctx, backPts, backR); ctx.stroke(); poly(ctx, frontPts, 12); ctx.stroke();
  if (signed) { ctx.strokeStyle = C.mint; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx0 + tabH + 4, T - tabH + 6); ctx.lineTo(tabR - 4, T - tabH + 6); ctx.stroke(); if (fh > 50) seal(ctx, fR - 34, B - 34, 14); }
  ctx.restore();
  return { left: L, right: R, top: T - tabH, bottom: B, frontTop };
}

// ------------------------------------------------------------------------------------------------------------ key card
function keyGlyph(ctx, cx, cy, s, col) {
  ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-s * 0.28, 0, s * 0.2, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.08, 0); ctx.lineTo(s * 0.44, 0); ctx.moveTo(s * 0.28, 0); ctx.lineTo(s * 0.28, s * 0.17); ctx.moveTo(s * 0.42, 0); ctx.lineTo(s * 0.42, s * 0.17); ctx.stroke(); ctx.restore();
}
/** drawKeyCard(ctx, {x, y, w, h, name, fp, color, alpha}): a public key as a card: x, y = centre. A punched hole with a key, the
 *  agent's name (mono), its public signing fingerprint (mono, mint, grouped by four) and the identicon made from it. */
export function drawKeyCard(ctx, o) {
  const { x, y, w, h = 84, name = '', fp = '', color = C.studio, alpha = 1, size = 22 } = o;
  if (alpha <= 0.003) return;
  const L = Math.round(x - w / 2), R = L + w, T = Math.round(y - h / 2), B = T + h;
  ctx.save(); ctx.globalAlpha *= alpha;
  groundShadow(ctx, x, B + 6, w * 0.54, 9, 0.5);
  const g = ctx.createLinearGradient(0, T, 0, B); g.addColorStop(0, '#20405c'); g.addColorStop(0.5, '#173149'); g.addColorStop(1, '#122840');
  roundRect(ctx, L, T, w, h, 12); ctx.fillStyle = g; ctx.fill();
  ctx.save(); roundRect(ctx, L, T, w, h, 12); ctx.clip(); grain(ctx, 'card' + name, L, T, w, h, 0.03);
  ctx.fillStyle = rgba(color, 0.9); ctx.fillRect(L, T, 5, h); ctx.restore();
  ctx.strokeStyle = 'rgba(255,248,232,0.28)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L + 14, T + 3.5); ctx.lineTo(R - 14, T + 3.5); ctx.stroke();
  ctx.strokeStyle = rgba(C.mint, 0.9); ctx.lineWidth = 1.75; roundRect(ctx, L + 1, T + 1, w - 2, h - 2, 12); ctx.stroke();
  const hr = Math.round(h * 0.22), hx = L + 16 + hr, hy = Math.round(y);
  ctx.fillStyle = '#081019'; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, 7); ctx.fill(); ctx.strokeStyle = rgba(C.mint, 0.7); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, 7); ctx.stroke(); keyGlyph(ctx, hx, hy, hr * 1.15, C.mint);
  const box = h - 20; drawIdenticon(ctx, { x: R - 12 - box, y: T + 10, size: box, fp, color: C.mint });
  const tx = hx + hr + 14, room = R - 12 - box - 12 - tx; ctx.font = `500 ${size}px ${MONO}`;
  let ns = size; while (ns > 16 && ctx.measureText(name).width > room) { ns--; ctx.font = `500 ${ns}px ${MONO}`; }
  txt(ctx, name, tx, y - h * 0.2, ns, C.paper, { mono: 1, w: 500 });
  ctx.fillStyle = 'rgba(59,84,112,0.9)'; ctx.fillRect(tx, Math.round(y), room, 1);
  const hex = String(fp).replace(/^sha256:/, ''), grp = hex.match(/.{1,4}/g)?.join(' ') || '';
  ctx.font = `400 ${size - 2}px ${MONO}`; let gs = grp; while (ctx.measureText(gs).width > room && gs.length > 4) gs = gs.slice(0, -5);
  txt(ctx, gs, tx, y + h * 0.22, size - 2, C.mint, { mono: 1 });
  ctx.restore();
}

// ------------------------------------------------------------------------------------------------------------ commit chip
/** chipWidth(ctx, sha, agent, size): the width drawCommitChip will use. */
export function chipWidth(ctx, sha, agent, size = 22) { ctx.font = `600 ${size}px ${MONO}`; const sw = ctx.measureText(sha).width; ctx.font = `400 ${size}px ${MONO}`; return Math.round(size * 2 + sw + size * 1.4 + ctx.measureText(agent).width + size * 2.1); }
/** drawCommitChip(ctx, {x, y, sha, agent, color, signed, alpha, size, al}): a signed commit: team dot, short sha, agent, mint seal. x, y = centre (al 'center') or left edge. */
export function drawCommitChip(ctx, o) {
  const { x, y, sha = '', agent = '', color = C.studio, signed = true, alpha = 1, size = 22, al = 'center', lit = 0, minW = 0 } = o;
  if (alpha <= 0.003) return 0;
  const h = Math.round(size * 1.9), w = Math.max(minW, chipWidth(ctx, sha, agent, size)), L = Math.round(al === 'center' ? x - w / 2 : x), T = Math.round(y - h / 2);
  ctx.save(); ctx.globalAlpha *= alpha;
  groundShadow(ctx, L + w / 2 + 5, T + h + 3, w * 0.5, 5, 0.45);
  const g = ctx.createLinearGradient(0, T, 0, T + h); g.addColorStop(0, '#1d3a55'); g.addColorStop(1, '#132a40'); roundRect(ctx, L, T, w, h, h / 2); ctx.fillStyle = g; ctx.fill();
  if (lit > 0) { ctx.fillStyle = rgba(color, 0.18 * lit); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,248,232,0.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L + h / 2, T + 3.5); ctx.lineTo(L + w - h / 2, T + 3.5); ctx.stroke();
  ctx.strokeStyle = signed ? rgba(C.mint, 0.75) : 'rgba(243,234,216,0.5)'; ctx.lineWidth = 1.5; roundRect(ctx, L + 0.75, T + 0.75, w - 1.5, h - 1.5, h / 2); ctx.stroke();
  const dx = L + size * 1.0, dy = Math.round(y);
  ctx.fillStyle = rgba(color, 0.3); ctx.beginPath(); ctx.arc(dx, dy, size * 0.46, 0, 7); ctx.fill(); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(dx, dy, size * 0.3, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.arc(dx - 2, dy - 2, 2, 0, 7); ctx.fill();
  let cx = dx + size * 0.95; ctx.font = `600 ${size}px ${MONO}`; const sw = ctx.measureText(sha).width; txt(ctx, sha, cx, y + 1, size, C.paper, { mono: 1, w: 600 }); cx += sw + size * 0.65;
  ctx.fillStyle = C.edge; ctx.fillRect(Math.round(cx), T + 10, 1, h - 20); cx += size * 0.7; txt(ctx, agent, cx, y + 1, size, C.second, { mono: 1 });
  if (signed) seal(ctx, L + w - size * 1.05, dy, size * 0.5);
  ctx.restore(); return w;
}

// ------------------------------------------------------------------------------------------------------------ gate
/** drawGate(ctx, {x, y, w, h, open, approved, alpha}): x, y = centre; two posts with caps, an arm that lifts on open, a padlock
 *  while closed, and when approved a mint tick on the arm's post. The person who approves is drawn by the scene, as a light. */
export function drawGate(ctx, o) {
  const { x, y, w = 150, h = 110, open = 0, approved = 0, alpha = 1 } = o, op = clamp(open), L = Math.round(x - w / 2), R = L + w, T = Math.round(y - h / 2), B = T + h, pw = 20;
  if (alpha <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  groundShadow(ctx, x, B + 7, w * 0.7, 11, 0.6);
  const post = (px) => {
    const g = ctx.createLinearGradient(px, 0, px + pw, 0); g.addColorStop(0, '#3a6080'); g.addColorStop(0.5, '#2b4d6b'); g.addColorStop(1, '#203d58');
    roundRect(ctx, px, T + 10, pw, h - 10, 4); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(243,234,216,0.88)'; ctx.lineWidth = 2; roundRect(ctx, px + 1, T + 11, pw - 2, h - 11, 4); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,232,0.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px + 3.5, T + 18); ctx.lineTo(px + 3.5, B - 12); ctx.stroke();
    roundRect(ctx, px - 6, B - 8, pw + 12, 12, 4); ctx.fillStyle = '#1d3a55'; ctx.fill(); ctx.strokeStyle = 'rgba(243,234,216,0.65)'; ctx.lineWidth = 1.5; ctx.stroke();
    roundRect(ctx, px - 4, T, pw + 8, 12, 4); ctx.fillStyle = '#2b4d6b'; ctx.fill(); ctx.strokeStyle = 'rgba(243,234,216,0.88)'; ctx.lineWidth = 2; ctx.stroke();
  };
  post(L); post(R - pw);
  const hubX = L + pw / 2, hubY = Math.round(B - h * 0.62), armLen = R - pw / 2 - hubX - 2, ah = 16, ang = -op * 1.1;
  ctx.save(); ctx.translate(hubX, hubY); ctx.rotate(ang);
  ctx.save(); ctx.shadowColor = 'rgba(2,6,12,0.5)'; ctx.shadowBlur = 6; ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 3;
  const bg = ctx.createLinearGradient(0, -ah / 2, 0, ah / 2); bg.addColorStop(0, C.panelHi); bg.addColorStop(1, C.panel); roundRect(ctx, -18, -ah / 2, armLen + 18, ah, 5); ctx.fillStyle = bg; ctx.fill(); ctx.restore();
  // stripes on the arm
  ctx.save(); roundRect(ctx, -18, -ah / 2, armLen + 18, ah, 5); ctx.clip(); ctx.fillStyle = 'rgba(243,234,216,0.16)'; for (let s = 10; s < armLen; s += 26) { ctx.beginPath(); ctx.moveTo(s, ah / 2); ctx.lineTo(s + 10, -ah / 2); ctx.lineTo(s + 20, -ah / 2); ctx.lineTo(s + 10, ah / 2); ctx.fill(); } ctx.restore();
  ctx.strokeStyle = 'rgba(243,234,216,0.9)'; ctx.lineWidth = 2; roundRect(ctx, -17, -ah / 2 + 1, armLen + 16, ah - 2, 5); ctx.stroke();
  const la = 1 - clamp(op * 5);
  if (la > 0.01) { ctx.globalAlpha *= la; const lx = armLen * 0.56; ctx.fillStyle = C.panel; roundRect(ctx, lx - 12, -12, 24, 24, 6); ctx.fill(); ctx.strokeStyle = 'rgba(243,234,216,0.85)'; ctx.lineWidth = 2; roundRect(ctx, lx - 11, -11, 22, 22, 6); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(lx, -2.5, 4.3, Math.PI, 0); ctx.stroke(); ctx.fillStyle = 'rgba(243,234,216,0.9)'; roundRect(ctx, lx - 6, -1, 12, 9, 2); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle = '#2b4d6b'; ctx.beginPath(); ctx.arc(hubX, hubY, 9, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(243,234,216,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(hubX, hubY, 8, 0, 7); ctx.stroke(); ctx.fillStyle = C.second; ctx.beginPath(); ctx.arc(hubX, hubY, 2.6, 0, 7); ctx.fill();
  if (approved > 0.003) seal(ctx, R - pw / 2, T - 26, 18, clamp(approved));
  ctx.restore();
}

// ------------------------------------------------------------------------------------------------------------ page
/** drawPage(ctx, {x, y, w, h, address, progress, alpha}): the website as a browser window: x, y = centre. A bar with three dots
 *  and the address (mono), then the page drawn in from the top as progress rises: a heading bar, a film frame, text lines. */
export function drawPage(ctx, o) {
  const { x, y, w, h, address = '', progress = 1, alpha = 1, size = 20 } = o, p = clamp(progress), L = Math.round(x - w / 2), T = Math.round(y - h / 2), R = L + w, B = T + h, bar = Math.round(size * 2);
  if (alpha <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  groundShadow(ctx, x + w * 0.03, B + 9, w * 0.56, 12, 0.55);
  const g = ctx.createLinearGradient(0, T, 0, B); g.addColorStop(0, '#1b3550'); g.addColorStop(1, C.panel); roundRect(ctx, L, T, w, h, 10); ctx.fillStyle = g; ctx.fill();
  ctx.save(); roundRect(ctx, L, T, w, h, 10); ctx.clip();
  const tb = ctx.createLinearGradient(0, T, 0, T + bar); tb.addColorStop(0, '#294a68'); tb.addColorStop(1, '#1f3c57'); ctx.fillStyle = tb; ctx.fillRect(L, T, w, bar);
  ctx.fillStyle = 'rgba(2,8,16,0.5)'; ctx.fillRect(L, T + bar, w, 1);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(243,234,216,0.55)'; ctx.beginPath(); ctx.arc(L + 16 + i * 14, T + bar / 2, 4, 0, 7); ctx.fill(); }
  const ax = L + 64, aw = R - 10 - ax; roundRect(ctx, ax, T + 6, aw, bar - 12, (bar - 12) / 2); ctx.fillStyle = '#0d1c2b'; ctx.fill();
  ctx.font = `400 ${size}px ${MONO}`; let ad = address; while (ctx.measureText(ad).width > aw - 20 && ad.length > 4) ad = ad.slice(0, -2) + '…';
  txt(ctx, ad, ax + 10, T + bar / 2 + 1, size, C.paper, { mono: 1 });
  const cy0 = T + bar + 1, ch = h - bar - 1, pad = 16;
  ctx.beginPath(); ctx.rect(L, cy0, w, ch * p); ctx.clip();
  grain(ctx, 'page' + address, L, cy0, w, ch, 0.02);
  ctx.fillStyle = 'rgba(243,234,216,0.82)'; roundRect(ctx, L + pad, cy0 + 14, (w - 2 * pad) * 0.62, 10, 5); ctx.fill();
  const fw = Math.round((w - 2 * pad) * 0.48), fh2 = Math.round(Math.min(fw * 9 / 16, ch - 56)), fy = cy0 + 36;
  roundRect(ctx, L + pad, fy, fw, fh2, 4); const fg = ctx.createLinearGradient(L + pad, fy, L + pad + fw, fy + fh2); fg.addColorStop(0, '#16304a'); fg.addColorStop(1, '#0a1622'); ctx.fillStyle = fg; ctx.fill();
  ctx.strokeStyle = 'rgba(243,234,216,0.5)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = 'rgba(243,234,216,0.8)'; ctx.beginPath(); ctx.moveTo(L + pad + fw / 2 - 7, fy + fh2 / 2 - 9); ctx.lineTo(L + pad + fw / 2 + 10, fy + fh2 / 2); ctx.lineTo(L + pad + fw / 2 - 7, fy + fh2 / 2 + 9); ctx.fill();
  const r = seed('page' + address), lx = L + pad + fw + 14, lw = R - pad - lx;
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i === 0 ? 'rgba(243,234,216,0.7)' : 'rgba(196,202,216,0.5)'; roundRect(ctx, lx, fy + 4 + i * 16, lw * (i === 4 ? 0.5 : 0.75 + 0.25 * r()), 6, 3); ctx.fill(); }
  for (let i = 0; i < 3; i++) { const yy = fy + fh2 + 14 + i * 14; if (yy > B - 10) break; ctx.fillStyle = 'rgba(196,202,216,0.4)'; roundRect(ctx, L + pad, yy, (w - 2 * pad) * (0.7 + 0.3 * r()), 5, 2.5); ctx.fill(); }
  ctx.restore();
  if (p > 0 && p < 1) { ctx.fillStyle = 'rgba(243,234,216,0.5)'; ctx.fillRect(L, cy0 + ch * p - 1, w, 2); }
  ctx.strokeStyle = 'rgba(255,248,232,0.38)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L + 12, T + 3.5); ctx.lineTo(R - 12, T + 3.5); ctx.stroke();
  ctx.strokeStyle = 'rgba(243,234,216,0.85)'; ctx.lineWidth = 2; roundRect(ctx, L + 1, T + 1, w - 2, h - 2, 10); ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------------------------------------------------ board
/** drawBoard(ctx, {x, y, w, h, columns, cards, fill, alpha, size}): the cell's board: x, y = centre. One lane per column, its
 *  name at the top (from board.json); cards ([id, column]) arrive in their lanes in order as fill goes 0..1, each a small
 *  paper card with its id. Returns the lanes' centres. */
export function drawBoard(ctx, o) {
  const { x, y, w, h, columns = [], cards = [], fill = 1, alpha = 1, size = 22 } = o, L = Math.round(x - w / 2), T = Math.round(y - h / 2), n = columns.length || 1, gap = 10, lw = (w - gap * (n - 1)) / n, head = size + 18;
  if (alpha <= 0.003) return [];
  ctx.save(); ctx.globalAlpha *= alpha;
  groundShadow(ctx, x, T + h + 10, w * 0.56, 12, 0.5);
  const per = columns.map(() => 0), shown = cards.length * clamp(fill), ch = Math.max(8, Math.min(22, (h - head - 14) / Math.max(1, Math.max(...columns.map((c) => cards.filter((k) => k[1] === c).length))) - 4));
  const centres = [];
  columns.forEach((col, i) => {
    const lx = Math.round(L + i * (lw + gap)); centres.push(lx + lw / 2);
    roundRect(ctx, lx, T, lw, h, 10); const g = ctx.createLinearGradient(0, T, 0, T + h); g.addColorStop(0, 'rgba(34,64,95,0.7)'); g.addColorStop(1, 'rgba(18,38,58,0.7)'); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = col === 'done' ? rgba(C.mint, 0.75) : 'rgba(243,234,216,0.45)'; ctx.lineWidth = 1.5; roundRect(ctx, lx + 0.75, T + 0.75, lw - 1.5, h - 1.5, 10); ctx.stroke();
    ctx.font = `600 ${size}px ${FONT}`; txt(ctx, col, lx + lw / 2, T + head / 2 + 2, size, col === 'done' ? C.mint : C.paper, { w: 600, al: 'center' });
    ctx.fillStyle = 'rgba(243,234,216,0.18)'; ctx.fillRect(lx + 10, T + head, lw - 20, 1);
  });
  cards.forEach(([id, col], k) => {
    const a = clamp(shown - k); if (a <= 0) return; const i = columns.indexOf(col); if (i < 0) return;
    const lx = L + i * (lw + gap), cy = T + head + 8 + per[i] * (ch + 4); per[i]++;
    const drop = (1 - a) * 18; ctx.save(); ctx.globalAlpha *= a;
    roundRect(ctx, lx + 7, cy - drop, lw - 14, ch, 3); ctx.fillStyle = col === 'done' ? '#d9e8dc' : '#ece3cf'; ctx.fill();
    ctx.fillStyle = col === 'done' ? rgba('#2f7a5a', 0.9) : 'rgba(20,40,60,0.55)'; ctx.fillRect(lx + 7, cy - drop, 3, ch);
    if (ch >= 16) { ctx.font = `600 ${Math.min(14, ch - 3)}px ${MONO}`; txt(ctx, id, lx + 15, cy - drop + ch / 2 + 1, Math.min(14, ch - 3), '#14283c', { mono: 1, w: 600 }); }
    else { ctx.fillStyle = 'rgba(20,40,60,0.4)'; ctx.fillRect(lx + 15, cy - drop + ch / 2 - 1, (lw - 30) * 0.5, 2); }
    ctx.restore();
  });
  ctx.restore(); return centres;
}

// The three Bodo instruments of Bagurumba as line drawings: the kham, the sifung and the serja. A refinement of the
// drawings in ssc3-four (same footprint, same centre, so ssc3-four or any other block can swap these in), with more of
// each instrument's build, so they hold up when drawn large. Drawn centred on (0, 0); 1 unit is about 1 px at scale 1;
// w and h are the drawn width and height; y0 and y1 its top and bottom. Strokes and fills use the context's current
// strokeStyle and fillStyle; the caller sets lineWidth (divided by its scale) and alpha. Apache-2.0. By cl-1.productions.ssc.
// Drawing references (Wikipedia, "Bagurumba" and "Sifung"): the kham, a long cylindrical drum of wood and skin; the
// sifung, a long bamboo flute, blown from the side, with five finger holes; the serja, a bowed instrument of wood and
// skin, violin-like, with a round body and a scroll bent forward.
const faint = (g, a, lw, fn) => { g.save(); g.globalAlpha *= a; g.lineWidth *= lw; fn(); g.restore(); };

export const INST = {
  // a long drum of wood, its two ends covered in skin, laced along its length from one hoop to the other
  kham: { w: 124, h: 36, y0: -18, y1: 18, draw(g) {
    // the wooden body, a long cylinder, very slightly fuller in the middle
    g.beginPath(); g.moveTo(-54, -15); g.bezierCurveTo(-20, -17.5, 20, -17.5, 54, -15); g.lineTo(54, 15); g.bezierCurveTo(20, 17.5, -20, 17.5, -54, 15); g.closePath();
    faint(g, 0.07, 1, () => g.fill());
    g.beginPath(); g.moveTo(-54, -15); g.bezierCurveTo(-20, -17.5, 20, -17.5, 54, -15); g.moveTo(-54, 15); g.bezierCurveTo(-20, 17.5, 20, 17.5, 54, 15); g.stroke();
    // the near head: a skin stretched over a hoop (two rings); the far head shows as a half rim
    g.beginPath(); g.ellipse(-54, 0, 6, 15, 0, 0, Math.PI * 2); g.stroke();
    faint(g, 0.16, 1, () => { g.beginPath(); g.ellipse(-54, 0, 4.4, 12.4, 0, 0, Math.PI * 2); g.fill(); });
    faint(g, 0.6, 0.7, () => { g.beginPath(); g.ellipse(-54, 0, 4.4, 12.4, 0, 0, Math.PI * 2); g.stroke(); });
    g.beginPath(); g.ellipse(54, 0, 6, 15, 0, -Math.PI / 2, Math.PI / 2); g.stroke();
    // the two lacing hoops, a little in from each end (their front halves)
    faint(g, 0.8, 0.8, () => { g.beginPath(); g.ellipse(-47, 0, 5, 16, 0, -Math.PI / 2, Math.PI / 2); g.moveTo(47, -16); g.ellipse(47, 0, 5, 16, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); });
    // the lacing: straps running hoop to hoop in a long zigzag
    faint(g, 0.55, 0.65, () => { g.beginPath(); const n = 11;
      for (let i = 0; i <= n; i++) { const x = -44 + i * 88 / n, y = (i % 2 ? 1 : -1) * 15.6; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
    // the grain of the wood, two faint long lines
    faint(g, 0.22, 0.5, () => { g.beginPath(); g.moveTo(-40, -6); g.quadraticCurveTo(0, -7.5, 40, -6); g.moveTo(-36, 7); g.quadraticCurveTo(4, 8, 42, 6.5); g.stroke(); });
  } },
  // a long bamboo flute, blown from the side: its blowing hole, five finger holes, two nodes and thread bindings
  sifung: { w: 168, h: 14, y0: -7, y1: 7, draw(g) {
    g.beginPath(); g.roundRect(-82, -5, 164, 10, 5); faint(g, 0.08, 1, () => g.fill()); g.stroke();
    // the bamboo's nodes, each a pair of close rings
    faint(g, 0.6, 0.8, () => { g.beginPath(); for (const x of [-46, 30]) { for (const d of [-1.2, 1.2]) { g.moveTo(x + d, -5); g.lineTo(x + d, 5); } } g.stroke(); });
    // thread bindings near each end
    faint(g, 0.45, 0.55, () => { g.beginPath(); for (const x of [-74, -72, -70, 70, 72, 74]) { g.moveTo(x, -5); g.lineTo(x, 5); } g.stroke(); });
    // the blowing hole and the five finger holes
    g.beginPath(); g.ellipse(-62, 0, 3.2, 2.2, 0, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-4 + i * 13, 0, 1.9, 0, Math.PI * 2); g.fill(); }
    // a light along the top of the bamboo
    faint(g, 0.3, 0.5, () => { g.beginPath(); g.moveTo(-78, -2.6); g.lineTo(78, -2.6); g.stroke(); });
  } },
  // bowed and violin-like: a round body faced with skin, a bridge and strings, a neck and pegs, the scroll bent
  // forward at the top; its bow beside it
  serja: { w: 64, h: 92, y0: -48, y1: 40, draw(g) {
    // the round body, and the skin across its face
    g.beginPath(); g.arc(-4, 20, 16, 0, Math.PI * 2); faint(g, 0.08, 1, () => g.fill()); g.stroke();
    faint(g, 0.55, 0.7, () => { g.beginPath(); g.arc(-4, 20, 12.5, 0, Math.PI * 2); g.stroke(); });
    // the shoulder where the body meets the neck
    faint(g, 0.8, 0.8, () => { g.beginPath(); g.moveTo(-14, 8); g.quadraticCurveTo(-9, 4, -8, 0); g.moveTo(6, 8); g.quadraticCurveTo(1, 4, 0, 0); g.stroke(); });
    // the neck
    g.beginPath(); g.moveTo(-8, 1); g.lineTo(-7, -30); g.moveTo(0, 1); g.lineTo(-1, -30); g.stroke();
    // the pegbox and the scroll, bent forward
    g.beginPath(); g.moveTo(-7, -30); g.bezierCurveTo(-8, -40, 2, -46, 7, -40); g.bezierCurveTo(10, -36, 6, -32, 3, -34); g.stroke();
    faint(g, 0.75, 0.7, () => { g.beginPath(); for (const y of [-34, -28]) { g.moveTo(-7, y); g.lineTo(-12, y - 1); g.moveTo(-1, y + 1); g.lineTo(4, y); } g.stroke(); }); // pegs
    // the bridge, and the strings from the foot of the body over it to the top of the neck
    g.beginPath(); g.moveTo(-7.5, 25); g.lineTo(-7, 23); g.lineTo(-1, 23); g.lineTo(-0.5, 25); g.stroke();
    faint(g, 0.6, 0.55, () => { g.beginPath(); g.moveTo(-6, 34); g.lineTo(-5.5, -30); g.moveTo(-2, 34); g.lineTo(-2.5, -30); g.stroke(); });
    // the bow: a curved stick and its hair
    g.beginPath(); g.moveTo(14, -34); g.quadraticCurveTo(26, 4, 18, 38); g.stroke();
    faint(g, 0.55, 0.6, () => { g.beginPath(); g.moveTo(15, -32); g.lineTo(18, 36); g.stroke(); });
    faint(g, 0.9, 0.9, () => { g.beginPath(); g.moveTo(16, 34); g.lineTo(21, 40); g.stroke(); }); // the frog
  } },
};

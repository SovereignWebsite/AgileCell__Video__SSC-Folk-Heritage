// The river is the thread: a scene block for film 3, "Brahmaputra: River of Songs" (beats "The thread" and "London").
// Part 1 (0 to 10 s): first light moves west across a schematic Assam, seen from high above a dark ground with no borders.
// The Brahmaputra draws itself from east to west as a luminous braided line (its channels part around Majuli), and small
// warm lights gather along it: keepers rise where the traditions live (Dhemaji, Lakhimpur, Majuli, Guwahati, Goalpara,
// Dhubri, from the cell's graph.json), and more lights travel in from far away to meet them.
// Part 2 (10 to 20 s): the camera pulls out to a dark globe. The river's line keeps going: it lifts off at its western end
// and travels west in a long arc, half of the lights following it, and the dawn line travels with it. The camera comes
// down over London, where the arc meets a second river, the Thames, which lights up both ways, and the lights settle on it.
// Words only from film3/claims.md. A lab scene component (see ../harness.js for the contract). render(t) is a pure
// function of t: every position is computed from t, and all randomness is seeded once in create.
// Apache-2.0. By cl-1.productions.ssc (ssc3-river), for the requester's team.
export const meta = {
  id: 'ssc3-river',
  title: 'The river is the thread: Brahmaputra to Thames',
  beat: 'First light over a schematic Assam: the Brahmaputra draws itself as a braided line and warm lights gather along it (0 to 10 s); the camera pulls out and the line travels west across a dark globe to London, where it meets the Thames and the lights follow (10 to 20 s).',
  seconds: 20,
  sources: [
    { claim: 'In 2027 the conservatoire brings the keepers of Assam\'s living folk traditions and international musicians together, to learn from each other and make something new',
      url: 'https://sevensistersconservatoire.org/get-involved/preparations/#vision', title: 'Road to May 2027: Our 2027 vision', publisher: 'Seven Sisters Conservatoire' },
    { claim: '"The river is the thread: from the Brahmaputra to the Thames"',
      url: 'https://sevensistersconservatoire.org/get-involved/preparations/#vision', title: 'Road to May 2027: Our 2027 vision', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Our aspiration: London, September 2027, during Totally Thames, the city\'s month-long river festival (an aspiration; nothing agreed)',
      url: 'https://sevensistersconservatoire.org/get-involved/preparations/#vision', title: 'Road to May 2027: Our aspiration', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Subject to suitable sponsorship',
      url: 'https://sevensistersconservatoire.org/get-involved/preparations/#vision', title: 'Road to May 2027: Our 2027 vision', publisher: 'Seven Sisters Conservatoire' },
    { claim: 'Places along the river (Dhemaji, Lakhimpur, Majuli, Guwahati, Goalpara, Dhubri): positions from the cell\'s graph.json; the course of the Brahmaputra drawn schematically',
      url: 'https://en.wikipedia.org/wiki/Brahmaputra_River', title: 'Brahmaputra River', publisher: 'Wikipedia' },
    { claim: 'The course of the Thames through London, drawn schematically',
      url: 'https://en.wikipedia.org/wiki/River_Thames', title: 'River Thames', publisher: 'Wikipedia' },
  ],
};

// Inter, from the newsreel desk's fonts (not copied); system sans if it cannot load.
const FONT = '"SSC Inter", Inter, system-ui, sans-serif';
const PAPER = '#f3ead8', SECOND = '#c4cad8';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const V = { amber: hex('#ffc857'), paper: hex(PAPER), second: hex(SECOND), river: hex('#d6dde8') };

// The words, exactly (film3/claims.md, claims 3, 10 and 12), plus four names the claims use.
const WORDS = {
  thread: 'The river is the thread',
  from: ['From the Brahmaputra', 'to the Thames'],
  kick: 'Our aspiration',
  tt: ['Totally Thames,', 'September 2027'],
  spons: 'Subject to suitable sponsorship',
  brahma: 'Brahmaputra', assam: 'Assam', thames: 'Thames', london: 'London',
};

// When things happen (seconds from the scene's start). "thread" is [0, 10], "london" is [10, 20].
const T = { draw: [0.5, 5.4], label: [2.2, 9.6], thread: [5.2, 9.8], arc: [10.7, 15.7], from: [11.0, 15.9], thames: [16.7, 19.1],
  tt: [16.6, 20.6], end: 20 };

// The places (graph.json ids); the fallback numbers are graph.json's own, used only if it cannot be fetched.
const PLACE_IDS = ['district_dhemaji', 'district_lakhimpur', 'district_majuli', 'guwahati', 'district_goalpara', 'district_dhubri'];
const PLACE_FALLBACK = { district_dhemaji: [27.48, 94.58], district_lakhimpur: [27.2414, 94.1056], district_majuli: [26.95, 94.1667],
  guwahati: [26.1722, 91.7458], district_goalpara: [26.17, 90.62], district_dhubri: [26.02, 90.0] };
// The Brahmaputra, east to west, schematic: [lat, lon] through Sadiya, Dibrugarh, Majuli, Tezpur, Guwahati, Goalpara, Dhubri.
const BRAHMA = [[27.80, 95.66], [27.62, 95.25], [27.47, 94.90], [27.22, 94.52], [27.03, 94.26], [26.86, 93.96], [26.74, 93.55],
  [26.63, 93.05], [26.60, 92.78], [26.42, 92.25], [26.19, 91.75], [26.20, 91.20], [26.15, 90.66], [26.06, 90.30], [26.00, 89.96]];
// The Thames, west to east, schematic: Oxford, Reading, Windsor, Kingston, Westminster, Greenwich, Gravesend, the estuary.
const THAMES = [[51.47, -0.98], [51.52, -0.80], [51.50, -0.65],
  [51.44, -0.50], [51.43, -0.32], [51.47, -0.21], [51.50, -0.12], [51.503, -0.07], [51.50, 0.005], [51.493, 0.07],
  [51.48, 0.18], [51.445, 0.37], [51.47, 0.55], [51.52, 0.75], [51.50, 0.96]];
const LONDON = [51.507, -0.128];

// Layouts in pixels, one per orientation. Nothing in the top 8% or the bottom 26%.
const LAY = {
  land: { W: 1280, H: 720, cx: 640, cy: 330, R1: [11300, 12300], Rw: 330, Rw2: 372, RL: 25000, south: 14, cyW: 390, lcy: 430, ldx: -60,
    thread: [640, 96, 46], from: [[640, 96], null, 46], kick: [640, 84, 26], tt: [[640, 130], null, 46], spons: [640, 176, 26], spons1: [640, 144, 26] },
  port: { W: 720, H: 1280, cx: 360, cy: 590, R1: [6300, 6850], Rw: 290, Rw2: 318, RL: 25000, south: 12, cyW: 640, lcy: 640, ldx: 0,
    thread: [360, 196, 46], from: [[360, 176], [360, 234], 46], kick: [360, 160, 26], tt: [[360, 214], [360, 270], 46], spons: [360, 324, 26], spons1: [360, 244, 26] },
};

const D2R = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const s5 = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
const win = (t, a, b, fi = 0.7, fo = 0.6) => Math.min(sstep((t - a) / fi), 1 - sstep((t - (b - fo)) / fo));
function prng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// world vectors: X towards lat 0 lon 0, Y towards lon 90 E, Z north
const vec = (lat, lon, alt = 0) => { const a = lat * D2R, o = lon * D2R, r = 1 + alt; return [r * Math.cos(a) * Math.cos(o), r * Math.cos(a) * Math.sin(o), r * Math.sin(a)]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const slerp = (a, b, k) => { const w = Math.acos(clamp(dot(a, b), -1, 1)); if (w < 1e-6) return a; const sa = Math.sin((1 - k) * w) / Math.sin(w), sb = Math.sin(k * w) / Math.sin(w); return [a[0] * sa + b[0] * sb, a[1] * sa + b[1] * sb, a[2] * sa + b[2] * sb]; };
const L3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
// Catmull-Rom through [lat, lon] points, resampled to n points evenly by length
function spline(P, n) {
  const dense = [];
  for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 24; k++) { const u = k / 24, u2 = u * u, u3 = u2 * u;
      dense.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u3))); } }
  dense.push(P[P.length - 1]);
  const cum = [0]; for (let i = 1; i < dense.length; i++) { const c = Math.cos(dense[i][0] * D2R); cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], (dense[i][1] - dense[i - 1][1]) * c)); }
  const out = [], L = cum[cum.length - 1]; let j = 0;
  for (let i = 0; i < n; i++) { const d = L * i / (n - 1); while (j < cum.length - 2 && cum[j + 1] < d) j++; const k = (d - cum[j]) / ((cum[j + 1] - cum[j]) || 1);
    out.push([lerp(dense[j][0], dense[j + 1][0], k), lerp(dense[j][1], dense[j + 1][1], k)]); }
  return out;
}
// a polyline of world vectors, sampled by length
function path3(pts) { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  return { pts, cum, L: cum[cum.length - 1] }; }
function at3(p, u) { const d = clamp(u) * p.L; let lo = 0, hi = p.cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (p.cum[m] < d) lo = m; else hi = m; }
  const k = (d - p.cum[lo]) / ((p.cum[hi] - p.cum[lo]) || 1); return L3(p.pts[lo], p.pts[hi], k); }

export async function create({ canvas, THREE }) {
  try { await Promise.all([400, 600].map(async (wt) => { const f = new FontFace('SSC Inter', `url(${new URL(`../newsreel-desk/fonts/inter-latin-${wt}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(wt) }); await f.load(); document.fonts.add(f); })); } catch (e) { /* system sans */ }
  const place = { ...PLACE_FALLBACK };
  try { const g = await (await fetch(new URL('../../data/graph.json', import.meta.url))).json();
    for (const n of g.nodes) if (PLACE_IDS.includes(n.id) && typeof n.lat === 'number' && typeof n.lon === 'number') place[n.id] = [n.lat, n.lon]; } catch (e) { /* graph.json's numbers, kept above */ }
  const rnd = prng(20270905);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(1); renderer.setClearColor(0x070d16, 1);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(0, 1280, 0, -720, -10, 10);
  const disposables = [], keep = (x) => { disposables.push(x); return x; };
  const unit = keep(new THREE.PlaneGeometry(1, 1));

  // ---- the ground: a dark globe in orthographic view, lit by a dawn line, with a faint graticule of dots ----
  const bgU = { uRes: { value: new THREE.Vector2(1280, 720) }, uC: { value: new THREE.Vector2(640, 330) }, uR: { value: 1000 },
    uE: { value: new THREE.Vector3() }, uN: { value: new THREE.Vector3() }, uU: { value: new THREE.Vector3() }, uSun: { value: new THREE.Vector3() } };
  const bg = new THREE.Mesh(keep(new THREE.PlaneGeometry(2, 2)), keep(new THREE.ShaderMaterial({ uniforms: bgU, depthTest: false, depthWrite: false,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `precision highp float; uniform vec2 uRes, uC; uniform float uR; uniform vec3 uE, uN, uU, uSun;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float dots(float lat, float lon, float step, float R){ // a dot at each crossing of the graticule, a constant size in pixels
        float st = radians(step); float dl = lat - st * floor(lat / st + 0.5), dn = lon - st * floor(lon / st + 0.5);
        vec2 d = vec2(dn * cos(lat), dl) * R; float sp = st * R;
        return smoothstep(1.7, 0.5, length(d)) * smoothstep(14.0, 60.0, sp) * (1.0 - smoothstep(0.95, 1.12, abs(lat))); }
      void main(){ vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
        vec3 space = vec3(0.027, 0.051, 0.086), night = vec3(0.043, 0.078, 0.125), day = vec3(0.090, 0.165, 0.245);
        vec3 amber = vec3(1.0, 0.784, 0.341), silver = vec3(0.769, 0.792, 0.847);
        vec2 q = (p - uC) / uR; q.y = -q.y; float rho = length(q);
        vec3 col = space;
        float rim = exp(-abs(rho - 1.0) * uR / 10.0) * 0.16 + exp(-max(rho - 1.0, 0.0) * uR / 60.0) * 0.06 * step(1.0, rho);
        if (rho < 1.0) {
          float z = sqrt(1.0 - rho * rho); vec3 P = q.x * uE + q.y * uN + z * uU;
          float lat = asin(clamp(P.z, -1.0, 1.0)), lon = atan(P.y, P.x);
          float L = dot(P, uSun);
          col = mix(night, day, smoothstep(-0.06, 0.3, L));
          col += vec3(0.30, 0.42, 0.58) * exp(-pow((L - 0.06) / 0.14, 2.0)) * 0.035; // first light, just past the dawn line
          col += silver * (dots(lat, lon, 10.0, uR) * 0.20 + dots(lat, lon, 1.0, uR) * 0.13);
          col *= 0.86 + 0.14 * z;
        } else {
          float s = h21(floor(p / 3.0)); col += vec3(0.8) * step(0.9975, s) * 0.25 * smoothstep(1.02, 1.3, rho);
        }
        col += silver * rim * (0.55 + 0.45 * smoothstep(-0.3, 0.3, dot(uSun, normalize(q.x * uE + q.y * uN + 0.0001))));
        vec2 c = (p / uRes - 0.5) * vec2(uRes.x / max(uRes.x, uRes.y), uRes.y / max(uRes.x, uRes.y)) * 1.7;
        col *= 1.0 - 0.34 * smoothstep(0.35, 0.95, length(c));
        col += (h21(p + 0.37) - 0.5) * 2.5 / 255.0;
        gl_FragColor = vec4(col, 1.0); }` })));
  bg.frustumCulled = false; bg.renderOrder = -10; scene.add(bg);

  // ---- ribbons: soft luminous lines along a polyline in pixels ----
  const ribbon = (n, col, order) => {
    const pos = new Float32Array(n * 2 * 3), uv = new Float32Array(n * 2 * 2), idx = [];
    for (let i = 0; i < n; i++) { uv[i * 4] = i / (n - 1); uv[i * 4 + 1] = 0; uv[i * 4 + 2] = i / (n - 1); uv[i * 4 + 3] = 1; if (i < n - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const geo = keep(new THREE.BufferGeometry()); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
    const u = { uW: { value: 20 }, uCore: { value: 1.2 }, uCol: { value: new THREE.Vector3(...col) }, uI: { value: 0 }, uGlowI: { value: 0.5 }, uA: { value: 0 }, uB: { value: 1 },
      uHead: { value: 0 }, uL: { value: 100 }, uT: { value: 0 }, uFlow: { value: 0.25 } };
    const m = new THREE.Mesh(geo, keep(new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `precision highp float; varying vec2 vUv; uniform float uW, uCore, uI, uGlowI, uA, uB, uHead, uL, uT, uFlow; uniform vec3 uCol;
        void main(){ float s = vUv.x, across = abs(vUv.y - 0.5) * 2.0 * uW;
          float cr = smoothstep(uCore + 0.9, uCore - 0.5, across);
          float glow = (exp(-across * across / 32.0) * 0.75 + exp(-across * across / 260.0) * 0.28) * uGlowI;
          float d = s * uL; // pixels along the line
          float flow = 1.0 + uFlow * (pow(0.5 + 0.5 * sin(d / 38.0 - uT * 2.2), 6.0) - 0.15);
          float fa = 18.0 / max(uL, 1.0);
          float vis = smoothstep(uA - fa, uA + fa * 0.2, s) * smoothstep(uB + 0.002, uB - fa * 1.2, s);
          float head = uHead * exp(-max(uB - s, 0.0) * uL / 30.0) * step(s, uB + 0.003);
          vec3 c = uCol * (cr + glow) * flow + vec3(1.0) * cr * 0.22 + (uCol * 0.6 + vec3(0.6)) * head * (cr * 1.2 + glow * 1.3);
          gl_FragColor = vec4(c * vis * uI, 1.0); }` })));
    m.frustumCulled = false; m.renderOrder = order; scene.add(m);
    return { m, u, set(P, wd) {
      u.uW.value = wd; let len = 0;
      for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const dd = Math.hypot(dx, dy) || 1; dx /= dd; dy /= dd;
        const nx = -dy * wd, ny = dx * wd, o = i * 6; pos[o] = P[i][0] + nx; pos[o + 1] = -(P[i][1] + ny); pos[o + 3] = P[i][0] - nx; pos[o + 4] = -(P[i][1] - ny);
        if (i) len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); }
      u.uL.value = len; geo.attributes.position.needsUpdate = true; } };
  };

  // the Brahmaputra: a main channel and three braids that part and meet, widest around Majuli
  const NR = 220, river = spline(BRAHMA, NR);
  const rNorm = river.map((p, i) => { const a = river[Math.max(0, i - 1)], b = river[Math.min(NR - 1, i + 1)], c = Math.cos(p[0] * D2R);
    const dx = (b[1] - a[1]) * c, dy = b[0] - a[0], l = Math.hypot(dx, dy) || 1; return [dx / l, -dy / l]; }); // [dlat, dlon*cos] to the left (north) side
  let majS = 0, best = 1e9; const maj = place.district_majuli;
  river.forEach((p, i) => { const d = Math.hypot(p[0] - maj[0], (p[1] - maj[1]) * 0.9); if (d < best) { best = d; majS = i / (NR - 1); } });
  const BRAIDS = [{ a: 0, f: 0, ph: 0, w: 1.15, i: 0.62 }, { a: 0.085, f: 7.0, ph: 0.4, w: 0.75, i: 0.5 }, { a: 0.075, f: 9.5, ph: 2.6, w: 0.7, i: 0.45 }, { a: 0.06, f: 13.0, ph: 4.1, w: 0.6, i: 0.4 }];
  const braidAmp = (s) => 0.55 + 0.45 * Math.sin(s * 23.0 + 1.1) * Math.sin(s * 5.0) + 1.3 * Math.exp(-Math.pow((s - majS) / 0.035, 2));
  const strands = BRAIDS.map((b, k) => ({ ...b, r: ribbon(NR, k ? V.second : V.river, 2), P: river.map(() => [0, 0]) }));
  const riverAt = (s) => { const x = clamp(s) * (NR - 1), i = Math.min(NR - 2, Math.floor(x)), k = x - i; return [lerp(river[i][0], river[i + 1][0], k), lerp(river[i][1], river[i + 1][1], k)]; };

  // the arc: from the river's western end to London, lifting off the globe; denser at both ends
  const NA = 200, A0 = river[NR - 1], vA = vec(A0[0], A0[1]), vL = vec(LONDON[0], LONDON[1]);
  const arcU = []; for (let i = 0; i < NA; i++) { const u = i / (NA - 1); arcU.push(0.5 - 0.5 * Math.cos(Math.PI * u)); }
  // a curve on the sphere (de Casteljau with slerp) that leaves the river heading west, then turns north-west to London
  const vC1 = vec(31, 64), vC2 = vec(58, 26), arcAlt = (s) => 0.07 * Math.sin(Math.PI * s), sl = (a, b, k) => norm(slerp(a, b, k));
  const arcV = arcU.map((s) => { const a = sl(vA, vC1, s), b = sl(vC1, vC2, s), c = sl(vC2, vL, s), v = sl(sl(a, b, s), sl(b, c, s), s), r = 1 + arcAlt(s); return [v[0] * r, v[1] * r, v[2] * r]; });
  const arcR = ribbon(NA, V.river, 3);
  const sToArcIdx = (s) => Math.acos(clamp(1 - 2 * s, -1, 1)) / Math.PI; // the arc's length share s to its ribbon parameter

  // the Thames, drawn outwards both ways from London
  const NT = 90, thames = spline(THAMES, NT * 2 - 1);
  let li = 0; best = 1e9; thames.forEach((p, i) => { const d = Math.hypot(p[0] - LONDON[0], p[1] - LONDON[1]); if (d < best) { best = d; li = i; } });
  const up = thames.slice(0, li + 1).reverse(), down = thames.slice(li);
  const resample = (pts, n) => { const out = []; for (let i = 0; i < n; i++) { const x = i / (n - 1) * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(x)), k = x - j; out.push([lerp(pts[j][0], pts[j + 1][0], k), lerp(pts[j][1], pts[j + 1][1], k)]); } return out; };
  const thUp = resample(up, NT), thDown = resample(down, NT);
  const thR = [ribbon(NT, V.river, 2), ribbon(NT, V.river, 2)];

  // ---- the lights: keepers rise at the places along the river; musicians travel in from far away ----
  const lights = [];
  const placeList = PLACE_IDS.map((id) => place[id]);
  // the time the river's drawing head passes a point s along it
  const headS = (t) => sstep((t - T.draw[0]) / (T.draw[1] - T.draw[0]));
  const passT = (s) => { let lo = T.draw[0], hi = T.draw[1]; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (headS(m) < s) lo = m; else hi = m; } return lo; };
  const nearestS = (p) => { let bi = 0, bd = 1e9; river.forEach((q, i) => { const d = Math.hypot(q[0] - p[0], (q[1] - p[1]) * 0.9); if (d < bd) { bd = d; bi = i; } }); return bi / (NR - 1); };
  placeList.forEach((pl, pi) => {
    const s = nearestS(pl), rp = riverAt(s), t0 = passT(s);
    for (let j = 0; j < 5; j++) { // keepers: born at the place, drawn a little towards the river
      const ang = rnd() * 6.283, rr = 0.03 + rnd() * 0.09, home = [lerp(pl[0], rp[0], 0.35) + Math.sin(ang) * rr, lerp(pl[1], rp[1], 0.35) + Math.cos(ang) * rr * 1.1];
      const start = [home[0] + Math.sin(ang) * 0.10, home[1] + Math.cos(ang) * 0.12];
      lights.push({ kind: 'k', home, start, t0: t0 + 0.25 + j * 0.28 + rnd() * 0.2, dur: 1.6, ph: rnd() * 6.28, sz: 0.85 + rnd() * 0.35, place: pi });
    }
  });
  const NM = 26;
  for (let m = 0; m < NM; m++) { // musicians: from far away (mostly from the west), each to one of the places
    const pi = m % placeList.length, pl = placeList[pi], s = nearestS(pl), rp = riverAt(s);
    const ang = rnd() * 6.283, rr = 0.04 + rnd() * 0.10, home = [lerp(pl[0], rp[0], 0.55) + Math.sin(ang) * rr, lerp(pl[1], rp[1], 0.55) + Math.cos(ang) * rr * 1.1];
    const dir = (m % 3 === 0 ? 0.0 : Math.PI) + (rnd() - 0.5) * 2.2, far = 5 + rnd() * 6; // a third from the east, the rest from the west
    const from = [home[0] + Math.sin(dir) * far * 0.55, home[1] + Math.cos(dir) * far];
    const bend = (rnd() - 0.5) * far * 0.5, mid = [(from[0] + home[0]) / 2 + Math.cos(dir) * bend * 0.4, (from[1] + home[1]) / 2 - Math.sin(dir) * bend];
    lights.push({ kind: 'm', home, from, mid, t0: 2.2 + rnd() * 3.8, dur: 3.0 + rnd() * 1.2, ph: rnd() * 6.28, sz: 0.75 + rnd() * 0.3, place: pi });
  }
  // in part 2, half the lights follow the line: along the river to its end, up the arc, down to London, then out along the Thames
  const order = lights.map((l, i) => i).sort(() => 0).filter((i) => i % 2 === 0);
  const thAll = [...up.slice().reverse(), ...down.slice(1)];
  order.forEach((i, k) => {
    const l = lights[i], s0 = nearestS(l.home), i0 = Math.round(s0 * (NR - 1));
    const pts = [vec(l.home[0], l.home[1])];
    for (let j = i0; j < NR; j += 3) pts.push(vec(river[j][0], river[j][1]));
    for (let j = 1; j < NA; j++) pts.push(arcV[j]);
    // a slot on the Thames, spread along it both ways from London
    const sl = k / (order.length - 1), ti = Math.round(lerp(10, thAll.length - 10, sl)), tp = thAll[ti];
    const off = (rnd() - 0.5) * 0.05, slot = [tp[0] + off, tp[1] + (rnd() - 0.5) * 0.03];
    const iL = li; const stepT = ti > iL ? 1 : -1; for (let j = iL; j !== ti; j += stepT) pts.push(vec(thAll[j][0], thAll[j][1]));
    pts.push(vec(slot[0], slot[1]));
    l.trav = { p: path3(pts), dep: 10.9 + 2.9 * (k / (order.length - 1)) + rnd() * 0.25, dur: 5.5 + rnd() * 0.4 };
    l.trav.arr = l.trav.dep + l.trav.dur;
  });
  const NL = lights.length, NTR = 3, NPTS = NL * (1 + NTR) + 1;
  const pPos = new Float32Array(NPTS * 3), pSize = new Float32Array(NPTS), pCol = new Float32Array(NPTS * 3), pI = new Float32Array(NPTS), pCore = new Float32Array(NPTS);
  const pGeo = keep(new THREE.BufferGeometry());
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1)); pGeo.setAttribute('aCol', new THREE.BufferAttribute(pCol, 3));
  pGeo.setAttribute('aI', new THREE.BufferAttribute(pI, 1)); pGeo.setAttribute('aCore', new THREE.BufferAttribute(pCore, 1));
  const pts = new THREE.Points(pGeo, keep(new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aSize, aI, aCore; attribute vec3 aCol; varying vec3 vCol; varying float vI, vSize, vCore;
      void main(){ vCol = aCol; vI = aI; vSize = aSize; vCore = aCore; gl_PointSize = aSize; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `precision highp float; varying vec3 vCol; varying float vI, vSize, vCore;
      void main(){ vec2 c = gl_PointCoord - 0.5; float r = length(c) * vSize, d = r - vCore;
        float core = smoothstep(0.9, -0.9, d), halo = exp(-max(d, 0.0) / (vCore * 0.9 + 2.0)) * 0.5 + exp(-max(d, 0.0) / (vSize * 0.16)) * 0.16;
        float edge = 1.0 - smoothstep(0.38, 0.5, length(c));
        vec3 col = vCol * (core + halo) + vec3(1.0) * core * 0.4;
        gl_FragColor = vec4(col * vI * edge, 1.0); }` })));
  pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
  const setP = (i, x, y, size, core, col, I) => { pPos[i * 3] = x; pPos[i * 3 + 1] = -y; pSize[i] = size; pCore[i] = core; pCol[i * 3] = col[0]; pCol[i * 3 + 1] = col[1]; pCol[i * 3 + 2] = col[2]; pI[i] = I; };
  const KEEP = V.amber, MUS = V.amber.map((v, i) => lerp(v, V.paper[i], 0.45));

  // ---- words: canvas textures on planes, drawn at twice the size ----
  const meas = document.createElement('canvas').getContext('2d');
  const font = (px, wt) => `${wt} ${px * 2}px ${FONT}`;
  const word = (text, px, wt, colour, track = 0) => {
    meas.font = font(px, wt); const tw = meas.measureText(text).width + track * 2 * px * text.length;
    const cw = Math.ceil(tw + px * 2.4), ch = Math.ceil(px * 2 * 1.9);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
    g.font = font(px, wt); g.textBaseline = 'middle'; g.textAlign = 'center'; g.shadowColor = 'rgba(4, 8, 16, 0.9)'; g.shadowBlur = px * 0.6; g.fillStyle = colour;
    if (track) { try { g.letterSpacing = `${track * 2 * px}px`; } catch (e) { /* no tracking */ } }
    g.fillText(text, cw / 2 + (track ? track * px : 0), ch / 2 + px * 0.08);
    const tx = keep(new THREE.CanvasTexture(c)); tx.colorSpace = THREE.SRGBColorSpace; tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter;
    const m = new THREE.Mesh(unit, keep(new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, opacity: 0 })));
    m.frustumCulled = false; m.renderOrder = 9; m.scale.set(cw / 2, ch / 2, 1); scene.add(m);
    return { m, place(x, y, o) { m.position.set(x, -y, 0); m.material.opacity = o; m.visible = o > 0.003; } };
  };
  const tw = {
    thread: word(WORDS.thread, 46, 600, PAPER),
    from: [word(WORDS.from.join(' '), 46, 600, PAPER), word(WORDS.from[0], 46, 600, PAPER), word(WORDS.from[1], 46, 600, PAPER)],
    kick: word(WORDS.kick, 26, 600, SECOND, 0.12),
    tt: [word(WORDS.tt.join(' '), 46, 600, PAPER), word(WORDS.tt[0], 46, 600, PAPER), word(WORDS.tt[1], 46, 600, PAPER)],
    spons: word(WORDS.spons, 26, 400, SECOND),
    brahma: word(WORDS.brahma, 26, 400, SECOND, 0.06), assam: word(WORDS.assam.toUpperCase(), 26, 600, SECOND, 0.22),
    assam2: word(WORDS.assam, 26, 400, SECOND), london: word(WORDS.london, 26, 400, SECOND), thames: word(WORDS.thames, 26, 400, SECOND, 0.06),
  };

  // ---- the camera over the globe: where it looks (a point on the sphere), how near (radius in pixels) ----
  const LC = [51.48, -0.18];
  function view(t, lay) {
    const cA = vec(26.86, 92.8), cL = vec(LC[0], LC[1]);
    let R, c = 0;
    const lA0 = Math.log(lay.R1[0]), lA = Math.log(lay.R1[1]), lW = Math.log(lay.Rw), lW2 = Math.log(lay.Rw2), lL = Math.log(lay.RL);
    if (t < 10) R = Math.exp(lerp(lA0, lA, t / 10));
    else if (t < 13.3) R = Math.exp(lerp(lA, lW, s5((t - 10) / 3.3)));
    else if (t < 15.6) R = Math.exp(lerp(lW, lW2, sstep((t - 13.3) / 2.3)));
    else R = Math.exp(lerp(lW2, lL, s5((t - 15.6) / 3.9)));
    c = s5((t - 10.4) / 6.0);
    const U0 = norm(slerp(cA, cL, c)), lat0 = Math.asin(U0[2]) - lay.south * D2R * Math.pow(Math.sin(Math.PI * c), 1.5), lon0 = Math.atan2(U0[1], U0[0]);
    const U = vec(lat0 / D2R, lon0 / D2R);
    const E = [-Math.sin(lon0), Math.cos(lon0), 0], N = [-Math.sin(lat0) * Math.cos(lon0), -Math.sin(lat0) * Math.sin(lon0), Math.cos(lat0)];
    const k = sstep((t - 15.6) / 3.9), kw = s5((t - 10) / 3.3);
    const cx = lay.cx + lay.ldx * k, cy = lerp(lerp(lay.cy, lay.cyW, kw), lay.lcy, k);
    return { E, N, U, R, cx, cy };
  }
  const proj = (v, vw) => { const x = dot(v, vw.E), y = dot(v, vw.N), z = dot(v, vw.U); return [vw.cx + x * vw.R, vw.cy - y * vw.R, z]; };
  const projLL = (lat, lon, vw) => proj(vec(lat, lon), vw);

  function render(time, w, h) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false); renderer.setViewport(0, 0, w, h);
    const t = clamp(time, 0, T.end), lay = w >= h ? LAY.land : LAY.port, port = w < h;
    camera.left = 0; camera.right = w; camera.top = 0; camera.bottom = -h; camera.updateProjectionMatrix();
    const vw = view(t, lay);
    // the dawn line travels west: across Assam in part 1, then with the thread to London
    const lonT = t < 10 ? lerp(96.8, 91.0, t / 10) : lerp(91.0, -1.2, s5((t - 10.4) / 7.6));
    const sun = vec(9, lonT + 90);
    bgU.uRes.value.set(w, h); bgU.uC.value.set(vw.cx, vw.cy); bgU.uR.value = vw.R;
    bgU.uE.value.set(...vw.E); bgU.uN.value.set(...vw.N); bgU.uU.value.set(...vw.U); bgU.uSun.value.set(...sun);
    const zoomK = clamp((Math.log(vw.R) - Math.log(lay.Rw)) / (Math.log(lay.R1[0]) - Math.log(lay.Rw))); // 1 near, 0 at the globe

    // the river
    const hs = headS(t), out = t > 10 ? 1 - 0.35 * sstep((t - 15.6) / 2) : 1;
    for (const st of strands) {
      for (let i = 0; i < NR; i++) { const s = i / (NR - 1), p = river[i], n = rNorm[i];
        const off = st.a ? st.a * braidAmp(s) * Math.sin(s * st.f * 6.283 + st.ph + t * 0.12) * (0.6 + 0.4 * Math.sin(s * 3.7 + st.ph)) : 0;
        const pp = projLL(p[0] + n[1] * off, p[1] + n[0] * off / Math.cos(p[0] * D2R), vw); st.P[i][0] = pp[0]; st.P[i][1] = pp[1]; }
      st.r.set(st.P, 16 + 6 * zoomK); st.r.u.uCore.value = st.w; st.r.u.uB.value = hs; st.r.u.uA.value = 0;
      st.r.u.uHead.value = st === strands[0] ? (1 - sstep((t - T.draw[1]) / 0.6)) : 0;
      st.r.u.uI.value = st.i * (st.a ? lerp(0.25, 1, zoomK) : 1) * out; st.r.u.uT.value = t; st.r.u.uGlowI.value = st.a ? 0.22 : 0.42;
    }
    // the arc
    const aS = s5((t - T.arc[0]) / (T.arc[1] - T.arc[0]));
    { const P = arcV.map((v) => proj(v, vw)); arcR.set(P, 18); arcR.u.uB.value = sToArcIdx(aS); arcR.u.uA.value = 0; arcR.u.uI.value = t > T.arc[0] ? 0.7 : 0;
      arcR.u.uHead.value = 1 - sstep((t - T.arc[1]) / 0.8); arcR.u.uT.value = t; arcR.u.uCore.value = 1.4; arcR.u.uGlowI.value = 0.55; }
    // the Thames
    const tS = s5((t - T.thames[0]) / (T.thames[1] - T.thames[0]));
    [thUp, thDown].forEach((line, k) => { const P = line.map((p) => projLL(p[0], p[1], vw)); thR[k].set(P, 18); thR[k].u.uB.value = tS; thR[k].u.uI.value = t > T.thames[0] ? 0.62 : 0;
      thR[k].u.uHead.value = 1 - sstep((t - T.thames[1]) / 0.6); thR[k].u.uT.value = t; thR[k].u.uCore.value = 1.5; thR[k].u.uGlowI.value = 0.6; });

    // the lights
    const sz = lerp(7, 17, zoomK * zoomK) * (port ? 0.95 : 1) + 6 * sstep((t - 17) / 2);
    lights.forEach((l, i) => {
      let v, I, trail = null;
      const breathe = 0.86 + 0.14 * Math.sin(t * 1.3 + l.ph);
      if (l.kind === 'k') { const k = s5((t - l.t0) / l.dur); v = vec(lerp(l.start[0], l.home[0], k), lerp(l.start[1], l.home[1], k)); I = sstep((t - l.t0) / 0.7) * breathe; }
      else { const k = 1 - Math.pow(1 - clamp((t - l.t0) / l.dur), 3), b = (u) => { const a = 1 - u; return [a * a * l.from[0] + 2 * a * u * l.mid[0] + u * u * l.home[0], a * a * l.from[1] + 2 * a * u * l.mid[1] + u * u * l.home[1]]; };
        const p = b(k); v = vec(p[0], p[1]); I = sstep((t - l.t0) / 0.8) * breathe;
        if (k < 1) trail = [1, 2, 3].map((j) => { const q = b(Math.max(0, k - j * 0.005)); return vec(q[0], q[1]); }); }
      if (l.trav && t > l.trav.dep) { const u = sstep((t - l.trav.dep) / l.trav.dur); v = at3(l.trav.p, u);
        if (u < 0.995) trail = [1, 2, 3].map((j) => at3(l.trav.p, Math.max(0, u - j * 0.006)));
        I = (0.9 + 0.1 * Math.sin(t * 2.0 + l.ph)) * (t > l.trav.arr ? breathe : 1); }
      else if (t > 15.6) I *= 1 - 0.4 * sstep((t - 15.6) / 2); // those that stay, far behind
      const p = proj(v, vw), col = l.kind === 'k' ? KEEP : MUS, s = sz * l.sz;
      setP(i * (1 + NTR), p[0], p[1], s * 2.1, s * 0.16, col, I * clamp(p[2] * 4));
      for (let j = 0; j < NTR; j++) { const o = i * (1 + NTR) + 1 + j;
        if (trail) { const q = proj(trail[j], vw); setP(o, q[0], q[1], s * (2.0 - j * 0.35), s * (0.12 - j * 0.025), col, I * (0.5 - j * 0.13)); } else setP(o, 0, 0, 1, 0.1, col, 0); }
    });
    // London, a quiet point that waits for the thread
    { const p = proj(vL, vw); setP(NPTS - 1, p[0], p[1], 26, 2.4, V.paper, 0.75 * win(t, 12.6, 20.5, 1.0) * (1 - 0.6 * sstep((t - 17) / 1.5))); }
    pGeo.attributes.position.needsUpdate = true; pGeo.attributes.aSize.needsUpdate = true; pGeo.attributes.aCol.needsUpdate = true; pGeo.attributes.aI.needsUpdate = true; pGeo.attributes.aCore.needsUpdate = true;

    // the words
    tw.thread.place(lay.thread[0], lay.thread[1], win(t, T.thread[0], T.thread[1], 0.9, 0.7));
    const fo = win(t, T.from[0], T.from[1], 0.9, 0.7);
    if (lay.from[1]) { tw.from[0].place(0, 0, 0); tw.from[1].place(lay.from[0][0], lay.from[0][1], fo); tw.from[2].place(lay.from[1][0], lay.from[1][1], fo); }
    else { tw.from[0].place(lay.from[0][0], lay.from[0][1], fo); tw.from[1].place(0, 0, 0); tw.from[2].place(0, 0, 0); }
    const to = win(t, T.tt[0], T.tt[1], 0.9, 0.5);
    tw.kick.place(lay.kick[0], lay.kick[1], to);
    if (lay.tt[1]) { tw.tt[0].place(0, 0, 0); tw.tt[1].place(lay.tt[0][0], lay.tt[0][1], to); tw.tt[2].place(lay.tt[1][0], lay.tt[1][1], to); }
    else { tw.tt[0].place(lay.tt[0][0], lay.tt[0][1], to); tw.tt[1].place(0, 0, 0); tw.tt[2].place(0, 0, 0); }
    // the caveat: under "The river is the thread" (2027 is said in this scene; story editor, film 3 v0.3), then under Totally Thames
    if (t < 10) tw.spons.place(lay.spons1[0], lay.spons1[1], win(t, T.thread[0] + 0.4, T.thread[1], 0.9, 0.7));
    else tw.spons.place(lay.spons[0], lay.spons[1], win(t, T.tt[0] + 0.4, T.tt[1], 0.9, 0.5));
    // labels that ride the map
    { const sb = port ? 0.42 : 0.5, p = riverAt(sb), n = rNorm[Math.round(sb * (NR - 1))], q = projLL(p[0] - 0.16, p[1] + n[0] * 0, vw);
      tw.brahma.place(q[0], q[1] + 22, win(t, T.label[0], T.label[1], 1.0, 0.7) * sstep((hs - sb) / 0.1)); }
    { const q = projLL(27.55, 92.55, vw); tw.assam.place(q[0], q[1] - (port ? 70 : 40), win(t, 1.2, 5.4, 1.0, 0.8)); }
    { const q = projLL(26.6, 92.6, vw); tw.assam2.place(q[0] + 4, q[1] + 34, win(t, 12.4, 15.8, 0.8, 0.6)); }
    { const q = proj(vL, vw), k = sstep((t - 15.6) / 3.9); tw.london.place(q[0], q[1] - lerp(30, 40, k), win(t, 12.6, 20.6, 0.8, 0.5)); }
    { const p = thDown[Math.round(NT * 0.62)], q = projLL(p[0], p[1], vw); tw.thames.place(q[0], q[1] + 34, win(t, 17.6, 20.6, 0.8, 0.5)); }

    renderer.render(scene, camera);
  }
  function dispose() { for (const d of disposables) d.dispose(); renderer.dispose(); }
  return { render, dispose };
}

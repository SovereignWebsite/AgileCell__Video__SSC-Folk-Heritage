// "Every one with a source": the cell's research graph (site/data/graph.json, copied by make-data.mjs into data.js)
// told as a film moment. One tradition lights, Kushan Gaan, and its connections draw out as light to its community,
// language, places and instruments. Then the second, Oi Nitom, does the same. Then what links them lights between the
// two: the Brahmaputra, Assam, Guwahati, the conservatoire and its 2027 workshop. Last, the camera pulls back and the
// whole graph glows, with its count. Shapes and colours are the data map's own (circle, square, triangle, diamond,
// hexagon, pentagon, ring). The layout is a seeded force layout (layout.js), one per orientation, computed once in
// create(); render(t) only moves a camera over it, so it is a pure function of t.
// A lab scene component (see ../harness.js for the contract). Apache-2.0. By the ssc-graph block agent (account A), 1 Dec 2026.
import { GRAPH } from './data.js';
import { layoutGraph, prng } from './layout.js';

export const meta = {
  id: 'ssc-graph',
  title: 'Every one with a source: the research graph',
  beat: 'Kushan Gaan lights and draws out its community, language, places and instruments; Oi Nitom does the same; the river, Assam and the 2027 workshop link them; the camera pulls back to the whole graph and its count.',
  seconds: 24,
  sources: [
    { claim: 'The research graph: 97 points and 159 connections, each with its source (three from the film\'s own brief), read 29 November 2026',
      url: 'https://github.com/SovereignWebsite/AgileCell__Video__SSC-Folk-Heritage/blob/dev/site/data/graph.json', title: 'site/data/graph.json', publisher: 'SSC folk heritage cell' },
    { claim: 'Kushan Gaan is performed by the Koch-Rajbongshi and sung in Kamtapuri; the instruments it uses',
      url: 'https://en.wikipedia.org/wiki/Kushan_dance', title: 'Kushan dance', publisher: 'Wikipedia' },
    { claim: 'Oi Nitom is sung by the Mising, in the Mising language, and danced at Ali-Aye-Ligang',
      url: 'https://en.wikipedia.org/wiki/Oi_Nitom', title: 'Oi Nitom', publisher: 'Wikipedia' },
    { claim: 'The Mising live on the northern banks of the Brahmaputra, concentrated in Dhemaji, Lakhimpur and Majuli',
      url: 'https://en.wikipedia.org/wiki/Mising_people', title: 'Mising people', publisher: 'Wikipedia' },
    { claim: 'The second Seven Sisters International Music Workshop, 2027, planned by the conservatoire, subject to suitable sponsorship',
      url: 'https://sevensistersconservatoire.org/get-involved/', title: '2027 Events & Collaboration', publisher: 'Seven Sisters Conservatoire' },
  ],
};

const FONT = '"SSC Inter", Inter, system-ui, sans-serif';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
// The data map's classes (site/assets/render.js, site.css night theme): colour always paired with shape.
const CLS = {
  tradition: { col: hex('#f2b45a'), shape: 0, r: 13 },  // circle, amber: the one accent
  community: { col: hex('#8fd19e'), shape: 1, r: 10.5 }, // square, green
  language: { col: hex('#8ab4f8'), shape: 2, r: 10.5 },  // triangle, blue
  place: { col: hex('#c9d3d9'), shape: 3, r: 9.5 },      // diamond, silver
  practice: { col: hex('#e6a0c4'), shape: 4, r: 8 },     // hexagon, pink
  org: { col: hex('#a3abc0'), shape: 5, r: 9 },          // pentagon, slate
  source: { col: hex('#f3ead8'), shape: 6, r: 6.5 },     // ring, paper
};
const PAPER = '#f3ead8', SECOND = '#c4cad8';

// The story, in node ids. Each step lights its nodes: 'reach' draws light from nodes already lit out to them (a node
// lights when the first line arrives), 'emit' lights them at once and draws their lines out to what is lit.
const STEPS = [
  // (1) Kushan Gaan
  { t: 0.5, mode: 'seed', ids: ['kushan_gaan'] },
  { t: 1.25, mode: 'reach', ids: ['koch_rajbongshi', 'lang_kamtapuri', 'district_goalpara', 'district_dhubri'], dur: 0.75, stagger: 0.2 },
  { t: 2.4, mode: 'reach', ids: ['bena', 'aar_banshi', 'mondira', 'sarinja', 'akhrai', 'violin', 'harmonium'], dur: 0.6, stagger: 0.09 },
  { t: 3.3, mode: 'reach', ids: ['role_mool', 'role_doari', 'pails', 'khol', 'script_beng_assam'], dur: 0.6, stagger: 0.1 },
  // (2) Oi Nitom
  { t: 7.0, mode: 'seed', ids: ['oi_nitom'] },
  { t: 7.7, mode: 'reach', ids: ['mising', 'lang_mising', 'ali_aye_ligang'], dur: 0.75, stagger: 0.2 },
  { t: 8.7, mode: 'reach', ids: ['district_dhemaji', 'district_lakhimpur', 'district_majuli'], dur: 0.7, stagger: 0.15 },
  { t: 9.5, mode: 'reach', ids: ['dhul', 'taal', 'gong', 'gungang', 'ahu_paddy', 'script_latin'], dur: 0.6, stagger: 0.09 },
  // (3) what links them
  { t: 12.7, mode: 'reach', ids: ['brahmaputra'], dur: 1.1, stagger: 0.12 },
  { t: 14.0, mode: 'reach', ids: ['assam', 'lang_assamese'], dur: 0.9, stagger: 0.06 },
  { t: 15.0, mode: 'reach', ids: ['guwahati'], dur: 0.7, stagger: 0.1 },
  { t: 15.7, mode: 'emit', ids: ['workshop_2027'], dur: 0.9, stagger: 0.12 },
  { t: 16.4, mode: 'reach', ids: ['ssc', 'btr'], dur: 0.6, stagger: 0.1 },
];
const T = { b2: 6.5, b3: 12.2, b4: 18.0, all0: 18.3, allGap: 0.55, count: 19.4, countEnd: 21.6, end: 24 };
const GROUP = {}; // which beat a node belongs to: 1, 2, 3; the rest are 4
STEPS.forEach((s) => s.ids.forEach((id) => { GROUP[id] = s.t < T.b2 ? 1 : s.t < T.b3 ? 2 : 3; }));

// Labels: only the nodes in focus, and only while they are. [id or group, text, px, weight, windows]
const LABELS = [
  ['kushan_gaan', 'Kushan Gaan', 38, 600, [[0.9, 6.7], [12.5, 17.9]]],
  ['koch_rajbongshi', null, 28, 600, [[2.0, 6.5]]],
  ['lang_kamtapuri', null, 28, 400, [[2.2, 6.5]]],
  ['district_goalpara', null, 28, 400, [[2.4, 6.5]]],
  ['district_dhubri', null, 28, 400, [[2.6, 6.5]]],
  ['@inst1', 'instruments', 26, 400, [[3.2, 6.5]]],
  ['oi_nitom', 'Oi Nitom', 38, 600, [[7.4, 12.2], [12.5, 17.9]]],
  ['mising', null, 28, 600, [[8.4, 12.0]]],
  ['lang_mising', 'Mising language', 28, 400, [[8.6, 12.0]]],
  ['ali_aye_ligang', null, 28, 400, [[8.8, 12.0]]],
  ['district_dhemaji', null, 28, 400, [[9.3, 12.0]]],
  ['district_lakhimpur', null, 28, 400, [[9.5, 12.0]]],
  ['district_majuli', null, 28, 400, [[9.7, 12.0]]],
  ['@inst2', 'instruments', 26, 400, [[10.2, 12.0]]],
  ['brahmaputra', null, 30, 600, [[13.7, 17.9]]],
  ['assam', null, 28, 400, [[14.8, 17.9]]],
  ['guwahati', null, 28, 400, [[15.6, 17.9]]],
  ['workshop_2027', 'The 2027 workshop', 28, 600, [[16.2, 17.9]], 'Subject to suitable sponsorship'],
  ['ssc', 'Seven Sisters Conservatoire', 26, 400, [[16.9, 17.9]], null, 'land'], // no room beside it in portrait
];

// Layouts in pixels. box: where the whole graph sits at the end; focus: where a beat's nodes are framed; count: the line.
// Nothing in the top 8% or the bottom 26%.
const LAY = {
  land: { W: 1280, H: 720, box: { x0: 70, y0: 70, x1: 1210, y1: 452 }, focus: { x0: 150, y0: 92, x1: 1130, y1: 500 },
    pin: { kushan_gaan: [0.24, 0.45], oi_nitom: [0.76, 0.45], workshop_2027: [0.5, 0.2], assam: [0.42, 0.56], brahmaputra: [0.6, 0.72], guwahati: [0.47, 0.88], ssc: [0.72, 0.07], workshop_2026: [0.42, 0.05] },
    pull: { btr: [0.36, 0.72, 0.03], lang_assamese: [0.55, 0.5, 0.02] },
    geo: (lon, lat) => [0.12 + (lon - 89.6) / 5.4 * 0.76, 0.5 + (26.6 - lat) * 0.5],
    count: { y: 500, lines: 1, px: 34 }, gravity: 0.03, spread: 1.2 },
  port: { W: 720, H: 1280, box: { x0: 40, y0: 118, x1: 680, y1: 830 }, focus: { x0: 70, y0: 140, x1: 650, y1: 900 },
    pin: { kushan_gaan: [0.5, 0.2], oi_nitom: [0.5, 0.82], workshop_2027: [0.72, 0.5], assam: [0.3, 0.44], brahmaputra: [0.36, 0.58], guwahati: [0.14, 0.52], ssc: [0.84, 0.34], workshop_2026: [0.84, 0.12] },
    pull: { btr: [0.24, 0.36, 0.03], lang_assamese: [0.55, 0.56, 0.02] },
    geo: (lon, lat) => [0.5 + (lat - 26.6) * 0.6, 0.12 + (lon - 89.6) / 5.4 * 0.76],
    count: { y: 884, lines: 2, px: 40 }, gravity: 0.03, spread: 1.2 },
};

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const s5 = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;
const win = (t, a, b, fi = 0.5, fo = 0.5) => Math.min(sstep((t - a) / fi), 1 - sstep((t - (b - fo)) / fo));

// The layout options for one orientation (also what a web explorer would pass to layoutGraph for the same picture).
export function layoutOptions(key) {
  const L = LAY[key], labelled = new Set(LABELS.map((l) => l[0]));
  return { box: L.box, pin: L.pin, pull: L.pull, geo: L.geo, seed: key === 'land' ? 1280 : 720, spread: L.spread, gravity: L.gravity, geoStrength: 0.12,
    radius: (i, n) => (n[2] === 'tradition' ? 40 : labelled.has(n[0]) ? 36 : n[2] === 'source' ? 9 : 14),
    length: (e) => { const a = GRAPH.nodes[e[0]], b = GRAPH.nodes[e[1]];
      if (a[2] === 'source' || b[2] === 'source') return 26;
      if (a[2] === 'tradition' || b[2] === 'tradition') return 90;
      if (GROUP[a[0]] === 3 || GROUP[b[0]] === 3) return 110;
      return 60; } };
}

export async function create({ canvas, THREE, reduced }) {
  try { await Promise.all([400, 600].map(async (wt) => { const f = new FontFace('SSC Inter', `url(${new URL(`../newsreel-desk/fonts/inter-latin-${wt}.woff2`, import.meta.url)}) format("woff2")`, { weight: String(wt) }); await f.load(); document.fonts.add(f); })); } catch (e) { /* system sans */ }
  const G = GRAPH, N = G.nodes.length, E = G.edges.length, at = new Map(G.nodes.map((n, i) => [n[0], i]));
  const cls = G.nodes.map((n) => CLS[n[2]] || CLS.org);
  const rnd = prng(9715929);

  // ---- the schedule: when each node lights and each line draws (seconds), from the story's steps ----
  const on = new Float64Array(N).fill(Infinity), eT0 = new Float64Array(E).fill(Infinity), eDur = new Float64Array(E).fill(0.6), eRev = new Uint8Array(E);
  const eGroup = new Uint8Array(E).fill(4), nGroup = G.nodes.map((n) => GROUP[n[0]] || 4);
  const lit = (i, t) => on[i] <= t + 1e-6;
  const draw = (k, from, t0, dur) => { if (eT0[k] < Infinity) return; eT0[k] = t0; eDur[k] = dur; eRev[k] = G.edges[k][0] === from ? 0 : 1; };
  const crosslinks = (t, grp) => G.edges.forEach((e, k) => { if (eT0[k] < Infinity) return; const a = e[0], b = e[1];
    if (on[a] < Infinity && on[b] < Infinity && Math.max(on[a], on[b]) <= t + 1.5) { const first = on[a] <= on[b] ? a : b; draw(k, first, Math.max(on[a], on[b]) + 0.15, 0.6); eGroup[k] = grp; } });
  for (const s of STEPS) {
    const grp = s.t < T.b2 ? 1 : s.t < T.b3 ? 2 : 3;
    if (s.mode === 'seed') { for (const id of s.ids) on[at.get(id)] = s.t; continue; }
    let k0 = 0;
    for (const id of s.ids) { const i = at.get(id);
      if (s.mode === 'emit') on[i] = s.t;
      G.edges.forEach((e, k) => { const j = e[0] === i ? e[1] : e[1] === i ? e[0] : -1; if (j < 0 || eT0[k] < Infinity || on[j] === Infinity) return;
        const t0 = s.t + (k0++) * s.stagger;
        if (s.mode === 'emit') draw(k, i, t0, s.dur); else { draw(k, j, t0, s.dur); on[i] = Math.min(on[i], t0 + s.dur); }
        eGroup[k] = grp; });
    }
    crosslinks(s.t + s.dur + 0.3, grp);
  }
  // (4) the rest, ring by ring out from what is lit, as the camera pulls back
  const ring = new Int32Array(N).fill(-1); let front = []; for (let i = 0; i < N; i++) if (on[i] < Infinity) { ring[i] = 0; front.push(i); }
  for (let r = 1; front.length; r++) { const next = [];
    for (const i of front) G.edges.forEach((e) => { const j = e[0] === i ? e[1] : e[1] === i ? e[0] : -1; if (j >= 0 && ring[j] < 0) { ring[j] = r; next.push(j); } });
    front = next; }
  const order = G.nodes.map((n, i) => i).filter((i) => on[i] === Infinity).sort((a, b) => ring[a] - ring[b] || a - b);
  for (const i of order) { const r = Math.max(1, ring[i]), t0 = T.all0 + (r - 1) * T.allGap + rnd() * 0.35;
    let best = -1, bt = Infinity; G.edges.forEach((e, k) => { const j = e[0] === i ? e[1] : e[1] === i ? e[0] : -1; if (j >= 0 && on[j] < Infinity && on[j] < bt && (ring[j] < r || on[j] < T.all0)) { bt = on[j]; best = k; } });
    const from = best >= 0 ? (G.edges[best][0] === i ? G.edges[best][1] : G.edges[best][0]) : -1;
    const start = Math.max(t0, from >= 0 ? on[from] : t0);
    if (best >= 0) { draw(best, from, start, 0.5); eGroup[best] = 4; }
    on[i] = start + 0.5; }
  G.edges.forEach((e, k) => { if (eT0[k] === Infinity) { const first = on[e[0]] <= on[e[1]] ? e[0] : e[1]; draw(k, first, Math.max(on[e[0]], on[e[1]]) + 0.1, 0.5); eGroup[k] = 4; } });
  // the count follows the light: how many points and lines are lit by t
  const onSorted = [...on].sort((a, b) => a - b), edSorted = G.edges.map((e, k) => eT0[k] + eDur[k]).sort((a, b) => a - b);
  const countAt = (arr, t) => { let n = 0; while (n < arr.length && arr[n] <= t) n++; return n; };

  // ---- the layouts, one per orientation (seeded, computed once) ----
  const lay = { land: layoutGraph(G, layoutOptions('land')), port: layoutGraph(G, layoutOptions('port')) };
  const depth = G.nodes.map((n, i) => (n[2] === 'source' ? -0.55 - 0.4 * rnd() : n[2] === 'tradition' ? 0.6 : (rnd() * 2 - 1) * 0.8)); // -1 far .. 1 near
  const ZPX = 110, PERSP = 1500;

  // the camera: a framing of a set of nodes in the focus area; the last one is the whole graph in its box
  const fit = (key, set, region, zmax, extra = 1) => { const P = lay[key]; let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const i of set) { a = Math.min(a, P.x[i]); c = Math.max(c, P.x[i]); b = Math.min(b, P.y[i]); d = Math.max(d, P.y[i]); }
    const bw = Math.max(80, c - a), bh = Math.max(80, d - b), rw = region.x1 - region.x0, rh = region.y1 - region.y0;
    return { cx: (a + c) / 2, cy: (b + d) / 2, z: Math.min(zmax, rw / bw, rh / bh) * extra, sx: (region.x0 + region.x1) / 2, sy: (region.y0 + region.y1) / 2 }; };
  const g1 = G.nodes.map((n, i) => i).filter((i) => nGroup[i] === 1), g2 = G.nodes.map((n, i) => i).filter((i) => nGroup[i] === 2);
  const g3 = G.nodes.map((n, i) => i).filter((i) => nGroup[i] <= 3);
  const cams = {};
  for (const key of ['land', 'port']) {
    const L = LAY[key], B = L.box, all = { cx: (B.x0 + B.x1) / 2, cy: (B.y0 + B.y1) / 2, z: 1, sx: (B.x0 + B.x1) / 2, sy: (B.y0 + B.y1) / 2 };
    const k1 = fit(key, g1, L.focus, 2.0), k2 = fit(key, g2, L.focus, 2.0), k3 = fit(key, g3, L.focus, 1.6);
    const kz = { ...k1, cx: lay[key].x[at.get('kushan_gaan')], cy: lay[key].y[at.get('kushan_gaan')], z: k1.z * 1.5 };
    cams[key] = [[0, kz], [0.4, kz], [5.6, k1], [6.3, k1], [7.6, k2], [11.6, { ...k2, z: k2.z * 0.96 }], [13.0, k3], [17.6, { ...k3, z: k3.z * 0.97 }], [20.8, all], [24, all]];
  }
  const camAt = (key, t) => { const C = cams[key]; let i = 0; while (i < C.length - 2 && t > C[i + 1][0]) i++;
    const [ta, A] = C[i], [tb, B] = C[i + 1], k = s5((t - ta) / (tb - ta || 1));
    return { cx: lerp(A.cx, B.cx, k), cy: lerp(A.cy, B.cy, k), z: Math.exp(lerp(Math.log(A.z), Math.log(B.z), k)), sx: lerp(A.sx, B.sx, k), sy: lerp(A.sy, B.sy, k) }; };

  // ---- three.js ----
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(1); renderer.setClearColor(0x0b1420, 1);
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(0, 720, 0, -1280, -10, 10);
  const disposables = [], keep = (x) => { disposables.push(x); return x; };

  // the ground: ink navy, a slow deep haze that drifts against the camera (parallax), vignette, fine grain
  const bgU = { uRes: { value: new THREE.Vector2(720, 1280) }, uCam: { value: new THREE.Vector3() }, uGlow: { value: 0 } };
  const bg = new THREE.Mesh(keep(new THREE.PlaneGeometry(2, 2)), keep(new THREE.ShaderMaterial({ uniforms: bgU, depthTest: false, depthWrite: false,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `precision highp float; uniform vec2 uRes; uniform vec3 uCam; uniform float uGlow;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
      void main(){ vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y), q = p / uRes;
        vec3 deep = vec3(0.043, 0.078, 0.125), mid = vec3(0.071, 0.149, 0.227);
        vec2 c = (q - vec2(0.5, 0.42)) * vec2(uRes.x / max(uRes.x, uRes.y), uRes.y / max(uRes.x, uRes.y));
        vec3 col = mix(mid, deep, smoothstep(0.0, 0.75, length(c)));
        vec2 w = (p - uRes * 0.5) / (380.0 * pow(uCam.z, 0.25)) + uCam.xy * 0.0016;
        float n = vn(w) * 0.6 + vn(w * 2.3 + 4.1) * 0.3 + vn(w * 5.1 - 2.0) * 0.1;
        col += vec3(0.10, 0.16, 0.26) * smoothstep(0.45, 0.95, n) * 0.35;
        col += vec3(0.95, 0.71, 0.35) * exp(-dot(c, c) * 7.0) * 0.035 * uGlow;
        col *= 1.0 - 0.42 * smoothstep(0.38, 0.95, length(c * 1.5));
        col += (h21(p + 0.37) - 0.5) * 2.2 / 255.0;
        gl_FragColor = vec4(col, 1.0); }` })));
  bg.frustumCulled = false; bg.renderOrder = -10; scene.add(bg);

  // ---- the lines: every edge a ribbon along a gentle curve, drawn as light from the end that lit first ----
  const SEG = 22, VE = (SEG + 1) * 2;
  const ePos = new Float32Array(E * VE * 3), eU = new Float32Array(E * VE), eSide = new Float32Array(E * VE), eCol = new Float32Array(E * VE * 3);
  const eDraw = new Float32Array(E * VE), eI = new Float32Array(E * VE), eLen = new Float32Array(E * VE), ePulse = new Float32Array(E * VE), eW = new Float32Array(E * VE), eTrim = new Float32Array(E * VE * 2);
  const eIdx = [];
  for (let k = 0; k < E; k++) for (let s = 0; s <= SEG; s++) { const v = k * VE + s * 2; eU[v] = eU[v + 1] = s / SEG; eSide[v] = -1; eSide[v + 1] = 1; if (s < SEG) eIdx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); }
  const eGeo = keep(new THREE.BufferGeometry());
  const attr = (g, name, arr, n) => { g.setAttribute(name, new THREE.BufferAttribute(arr, n)); };
  attr(eGeo, 'position', ePos, 3); attr(eGeo, 'aU', eU, 1); attr(eGeo, 'aSide', eSide, 1); attr(eGeo, 'aCol', eCol, 3); attr(eGeo, 'aDraw', eDraw, 1);
  attr(eGeo, 'aI', eI, 1); attr(eGeo, 'aLen', eLen, 1); attr(eGeo, 'aPulse', ePulse, 1); attr(eGeo, 'aW', eW, 1); attr(eGeo, 'aTrim', eTrim, 2); eGeo.setIndex(eIdx);
  const edges = new THREE.Mesh(eGeo, keep(new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute float aU, aSide, aDraw, aI, aLen, aPulse, aW; attribute vec3 aCol; attribute vec2 aTrim;
      varying float vU, vSide, vDraw, vI, vLen, vPulse, vW; varying vec3 vCol; varying vec2 vTrim;
      void main(){ vU = aU; vSide = aSide; vDraw = aDraw; vI = aI; vLen = aLen; vPulse = aPulse; vW = aW; vCol = aCol; vTrim = aTrim;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `precision highp float; varying float vU, vSide, vDraw, vI, vLen, vPulse, vW; varying vec3 vCol; varying vec2 vTrim;
      void main(){ float across = abs(vSide) * vW, u = vU, px = 1.0 / max(vLen, 1.0);
        float core = smoothstep(1.9, 0.5, across);
        float glow = exp(-across * across / 18.0) * 0.5 + exp(-across * across / 110.0) * 0.16;
        float vis = smoothstep(vDraw + px, vDraw - px, u) * smoothstep(vTrim.x - 2.0 * px, vTrim.x + 2.0 * px, u) * smoothstep(vTrim.y + 2.0 * px, vTrim.y - 2.0 * px, u);
        float head = (vDraw > 0.0 && vDraw < 1.0) ? exp(-abs(u - vDraw) * vLen / 16.0) : 0.0;
        float pulse = vPulse >= 0.0 ? exp(-abs(u - vPulse) * vLen / 20.0) : 0.0;
        vec3 c = vCol * (core * 0.85 + glow) * vI + (vCol * 0.6 + 0.55) * (head * 1.8 + pulse * 0.9) * (core + glow * 1.6) * min(1.0, vI * 1.6);
        gl_FragColor = vec4(c * vis, 1.0); }` })));
  edges.frustumCulled = false; edges.renderOrder = 2; scene.add(edges);
  const curve = new Float64Array(E); for (let k = 0; k < E; k++) curve[k] = (rnd() - 0.5) * 0.32;
  const ePhase = new Float64Array(E), ePeriod = new Float64Array(E); for (let k = 0; k < E; k++) { ePhase[k] = rnd(); ePeriod[k] = 2.6 + rnd() * 3.2; }

  // ---- the points: nodes in their shapes, the ripple each one sends out when it lights, and far dust for depth ----
  const NDUST = 140, NP = N * 2 + NDUST;
  const pPos = new Float32Array(NP * 3), pSize = new Float32Array(NP), pR = new Float32Array(NP), pCol = new Float32Array(NP * 3), pI = new Float32Array(NP), pShape = new Float32Array(NP), pGlow = new Float32Array(NP);
  const pGeo = keep(new THREE.BufferGeometry());
  attr(pGeo, 'position', pPos, 3); attr(pGeo, 'aSize', pSize, 1); attr(pGeo, 'aR', pR, 1); attr(pGeo, 'aCol', pCol, 3); attr(pGeo, 'aI', pI, 1); attr(pGeo, 'aShape', pShape, 1); attr(pGeo, 'aGlow', pGlow, 1);
  const pts = new THREE.Points(pGeo, keep(new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aSize, aR, aI, aShape, aGlow; attribute vec3 aCol; varying vec3 vCol; varying float vI, vSize, vR, vShape, vGlow;
      void main(){ vCol = aCol; vI = aI; vSize = aSize; vR = aR; vShape = aShape; vGlow = aGlow; gl_PointSize = aSize; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `precision highp float; varying vec3 vCol; varying float vI, vSize, vR, vShape, vGlow;
      void main(){ vec2 p = (gl_PointCoord - 0.5) * vSize; p.y = -p.y; float r = vR, d;
        int s = int(vShape + 0.5);
        float fade = 1.0 - smoothstep(0.4, 0.5, length(gl_PointCoord - 0.5));
        if (s == 7) { float rr = abs(length(p) - r) - 1.0; float ring = smoothstep(1.0, -0.6, rr) * 0.8 + exp(-max(rr, 0.0) / 5.0) * 0.35; gl_FragColor = vec4(vCol * ring * vI * fade, 1.0); return; }
        if (s == 8) { gl_FragColor = vec4(vCol * exp(-dot(p, p) / (r * r)) * vI * fade, 1.0); return; }
        if (s == 0) d = length(p) - r;
        else if (s == 6) d = abs(length(p) - r * 0.82) - max(1.0, r * 0.2);
        else { float n = s == 1 ? 4.0 : s == 2 ? 3.0 : s == 3 ? 4.0 : s == 4 ? 6.0 : 5.0;
          float off = (s == 1 || s == 4) ? 0.0 : 3.14159265 / n;
          float ap = r * (s == 1 ? 0.8 : s == 2 ? 0.6 : s == 3 ? 0.9 : s == 4 ? 0.9 : 0.84);
          d = -1e9; for (int k = 0; k < 6; k++) { if (float(k) >= n) break; float a = off + 6.2831853 * float(k) / n; d = max(d, dot(p, vec2(sin(a), cos(a))) - ap); }
          if (s == 1) d = max(abs(p.x), abs(p.y)) - ap; }
        float fill = smoothstep(0.9, -0.9, d);
        float lgt = clamp(0.5 + 0.6 * dot(p / max(r, 1.0), vec2(-0.5, 0.62)), 0.0, 1.0);
        float rim = smoothstep(-2.8, -0.3, d) * fill;
        vec2 sp = p - vec2(-0.3, 0.34) * r; float spec = exp(-dot(sp, sp) / (r * r * 0.09));
        vec3 body = vCol * (0.42 + 0.62 * lgt) + vCol * rim * 0.55 + vec3(1.0) * (rim * 0.12 + spec * 0.42);
        float dd = max(d, 0.0);
        float halo = (exp(-dd / (r * 0.5 + 1.5)) * 0.5 + exp(-dd / (r * 1.7 + 3.0)) * 0.22) * vGlow;
        vec3 col = body * fill + vCol * halo * (1.0 - fill);
        gl_FragColor = vec4(col * vI * fade, 1.0); }` })));
  pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts);
  const setP = (i, x, y, size, r, col, I, shape, glow) => { pPos[i * 3] = x; pPos[i * 3 + 1] = -y; pSize[i] = size; pR[i] = r; pCol[i * 3] = col[0]; pCol[i * 3 + 1] = col[1]; pCol[i * 3 + 2] = col[2]; pI[i] = I; pShape[i] = shape; pGlow[i] = glow; };
  const dust = []; for (let i = 0; i < NDUST; i++) dust.push({ u: rnd(), v: rnd(), d: 0.15 + rnd() * 0.35, s: 0.7 + rnd() * 1.1, b: 0.06 + rnd() * 0.12, ph: rnd() * 6.28 });
  const SILVER = hex('#c4cad8');

  // ---- words: canvas textures on planes, drawn at twice the size ----
  const unit = keep(new THREE.PlaneGeometry(1, 1));
  const meas = document.createElement('canvas').getContext('2d');
  const font = (px, wt) => `${wt} ${px * 2}px ${FONT}`;
  const mkTex = (c) => { const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };
  const plane = (tx, order) => { const m = new THREE.Mesh(unit, keep(new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false }))); m.frustumCulled = false; m.renderOrder = order; scene.add(m); return m; };
  // lines: [[text, colour, px, weight], ...] stacked and centred
  const paint = (c, lines) => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.textBaseline = 'middle'; g.textAlign = 'center';
    let y = 0; const tot = lines.reduce((s, l) => s + l[2] * 2 * 1.3, 0); y = (c.height - tot) / 2;
    for (const [txt, col, px, wt] of lines) { g.font = font(px, wt); const yy = y + px * 1.3;
      g.shadowColor = 'rgba(4, 9, 16, 0.95)'; g.shadowBlur = px * 0.7; g.fillStyle = col; g.fillText(txt, c.width / 2, yy + px * 0.08);
      g.shadowBlur = px * 0.25; g.fillText(txt, c.width / 2, yy + px * 0.08); y += px * 2 * 1.3; } };
  const textBlock = (lines, order = 9) => {
    const w = Math.max(...lines.map(([txt, , px, wt]) => { meas.font = font(px, wt); return meas.measureText(txt).width; })) + 60, h = lines.reduce((s, l) => s + l[2] * 2 * 1.3, 0) + 40;
    const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); paint(c, lines);
    const m = plane(mkTex(c), order); m.scale.set(c.width / 2, c.height / 2, 1); m.userData = { tw: (w - 60) / 2, th: (h - 40) / 2, c, lines }; return m; };

  const groupInst = (g) => G.nodes.map((n, i) => i).filter((i) => nGroup[i] === g && G.nodes[i][1] === 'instrument');
  const labels = LABELS.map(([id, text, px, wt, wins, sub, only]) => {
    const group = id.startsWith('@') ? groupInst(id === '@inst1' ? 1 : 2) : null;
    const t = group ? `${group.length} ${text}` : text || G.nodes[at.get(id)][3];
    const lines = [[t, PAPER, px, wt]]; if (sub) lines.push([sub, SECOND, 26, 400]);
    return { id, only, idx: group ? -1 : at.get(id), group, root: at.get(id === '@inst1' ? 'kushan_gaan' : 'oi_nitom'), wins, m: textBlock(lines) };
  });
  // the count: redrawn whenever its numbers change
  const countBox = {};
  for (const key of ['land', 'port']) { const C = LAY[key].count;
    const full = C.lines === 1 ? [[`${N} points, ${E} connections, every one with a source`, PAPER, C.px, 600]]
      : [[`${N} points, ${E} connections,`, PAPER, C.px, 600], ['every one with a source', PAPER, C.px * 0.8, 400]];
    countBox[key] = { m: textBlock(full), C, last: '' }; }
  const countText = (key, n, e) => (LAY[key].count.lines === 1 ? [[`${n} points, ${e} connections, every one with a source`, PAPER, LAY[key].count.px, 600]]
    : [[`${n} points, ${e} connections,`, PAPER, LAY[key].count.px, 600], ['every one with a source', PAPER, LAY[key].count.px * 0.8, 400]]);

  // where every node is on screen at time t: the camera's framing, a slight turn of the whole graph in depth that
  // settles flat as the camera pulls back, and perspective (near nodes a little larger, and they move more)
  const project = (key, t, w, h) => {
    const L = LAY[key], P = lay[key], sx = w / L.W, sy = h / L.H, su = Math.min(sx, sy), cam = camAt(key, t), port = key === 'port';
    const yaw = (port ? 0.16 : 0.22) * (1 - s5((t - 16.5) / 4.6)) * Math.cos(t * 0.21), pitch = 0.14 * (1 - s5((t - 16.5) / 4.6)) * Math.cos(t * 0.17 + 0.6);
    const cyw = Math.cos(yaw), syw = Math.sin(yaw), cpt = Math.cos(pitch), spt = Math.sin(pitch);
    const SX = new Float64Array(N), SY = new Float64Array(N), SS = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const x0 = P.x[i] - cam.cx, y0 = P.y[i] - cam.cy, z0 = depth[i] * ZPX / Math.max(0.6, cam.z);
      const x1 = x0 * cyw + z0 * syw, z1 = -x0 * syw + z0 * cyw, y1 = y0 * cpt - z1 * spt, z2 = y0 * spt + z1 * cpt;
      const f = PERSP / (PERSP - z2 * cam.z);
      SX[i] = (cam.sx + x1 * cam.z * f) * sx; SY[i] = (cam.sy + y1 * cam.z * f) * sy; SS[i] = f;
    }
    return { SX, SY, SS, cam, sx, sy, su, zoomR: Math.pow(cam.z, 0.55) };
  };
  const nodeR = (i, pr) => cls[i].r * pr.zoomR * pr.SS[i] * pr.su;
  // a label's centre for a side: r right, l left, t top, b bottom, and the four corners; g for a group (beyond it)
  const SIDES = ['r', 'l', 'b', 't', 'br', 'tr', 'bl', 'tl'];
  const SIDE = { land: { kushan_gaan: 'l', oi_nitom: 'r' }, port: { kushan_gaan: 'r', oi_nitom: 'r' } }; // preferred sides
  const labelAt = (l, side, t, pr, w, h) => {
    const tw = l.m.userData.tw, th = l.m.userData.th, { SX, SY, su } = pr; let x, y;
    if (l.group) {
      x = 0; y = 0; let n = 0; for (const i of l.group) if (t >= on[i]) { x += SX[i]; y += SY[i]; n++; } if (!n) return null; x /= n; y /= n;
      let dx = x - SX[l.root], dy = y - SY[l.root]; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
      let far = 0; for (const i of l.group) if (t >= on[i]) far = Math.max(far, (SX[i] - x) * dx + (SY[i] - y) * dy);
      const off = far + 16 * su + Math.abs(dx) * tw / 2 + Math.abs(dy) * th / 2; x += dx * off; y += dy * off;
    } else {
      const gap = nodeR(l.idx, pr) + 10 * su, dg = gap * 0.7; x = SX[l.idx]; y = SY[l.idx];
      if (side.includes('r')) x += (side.length > 1 ? dg : gap) + tw / 2; if (side.includes('l')) x -= (side.length > 1 ? dg : gap) + tw / 2;
      if (side.includes('b')) y += (side.length > 1 ? dg : gap) + th / 2; if (side.includes('t')) y -= (side.length > 1 ? dg : gap) + th / 2;
    }
    const cx = clamp(x, 16 + tw / 2, w - 16 - tw / 2), cy = clamp(y, h * 0.08 + 6 + th / 2, h * 0.74 - 6 - th / 2);
    return [cx, cy, tw, th, Math.abs(cx - x) + Math.abs(cy - y)]; // the last: how far the safe area pushed it from its node
  };
  // choose each label's side once per window, at the moment the camera rests, so that no label sits on another label
  // or on a lit node (greedy, traditions first, then in the order they appear)
  const sideOf = { land: new Map(), port: new Map() };
  for (const key of ['land', 'port']) {
    const w = LAY[key].W, h = LAY[key].H;
    const items = []; labels.forEach((l, li) => !(l.only && l.only !== key) && l.wins.forEach((wn, wi) => items.push({ l, li, wi, tr: wn[1] - 0.4 })));
    for (const it of items) { const pr = project(key, it.tr, w, h), placed = [];
      const together = items.filter((o) => o.l.wins[o.wi][0] <= it.tr && o.l.wins[o.wi][1] > it.tr && (o.l.idx < 0 || on[o.l.idx] <= it.tr));
      together.sort((p, q) => (q.l.group ? 1 : 0) - (p.l.group ? 1 : 0) || (G.nodes[q.l.idx]?.[2] === 'tradition' ? 1 : 0) - (G.nodes[p.l.idx]?.[2] === 'tradition' ? 1 : 0) || p.l.wins[p.wi][0] - q.l.wins[q.wi][0]);
      const discs = []; for (let i = 0; i < N; i++) if (on[i] <= it.tr) discs.push([pr.SX[i], pr.SY[i], nodeR(i, pr) + 4]);
      for (const o of together) {
        const pref = SIDE[key][o.l.id], cands = o.l.group ? ['g'] : pref ? [pref, ...SIDES.filter((s) => s !== pref)] : SIDES;
        let best = null, bs = Infinity;
        cands.forEach((sd, ci) => { const r = labelAt(o.l, sd, it.tr, pr, w, h); if (!r) return; const [x, y, tw, th] = r;
          let sc = ci * 30 + (pref && ci === 0 ? -200 : 0) + r[4] * 60;
          for (const [px, py, pw, ph] of placed) { const ox = Math.min(x + tw, px + pw) - Math.max(x - tw, px - pw), oy = Math.min(y + th, py + ph) - Math.max(y - th, py - ph); if (ox > 0 && oy > 0) sc += ox * oy * 4; }
          for (const [dx, dy, dr] of discs) { const ox = Math.min(x + tw, dx + dr) - Math.max(x - tw, dx - dr), oy = Math.min(y + th, dy + dr) - Math.max(y - th, dy - dr); if (ox > 0 && oy > 0) sc += ox * oy * 1.5; }
          if (sc < bs) { bs = sc; best = [sd, r]; } });
        if (!best) continue;
        placed.push([best[1][0], best[1][1], best[1][2] + 4, best[1][3] + 2]);
        if (o === it || (o.l === it.l && o.wi === it.wi)) sideOf[key].set(`${it.li}:${it.wi}`, best[0]);
      }
    }
  }

  // ---- the frame at time t ----
  function render(time, w, h) {
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false); renderer.setViewport(0, 0, w, h);
    const t = reduced ? 23 : clamp(time, 0, meta.seconds), port = h >= w, key = port ? 'port' : 'land', L = LAY[key], P = lay[key];
    camera.left = 0; camera.right = w; camera.top = 0; camera.bottom = -h; camera.updateProjectionMatrix();
    const pr = project(key, t, w, h), { SX, SY, SS, cam, sx, sy, su } = pr;
    bgU.uRes.value.set(w, h); bgU.uCam.value.set(cam.cx * cam.z, cam.cy * cam.z, cam.z); bgU.uGlow.value = s5((t - 18.5) / 3);

    // emphasis: the beat in focus is bright, the ones before it step back, all glow together at the end
    const fin = s5((t - T.b4) / 2.5);
    const emph = (g) => {
      if (g === 1) return t < T.b2 ? 1 : t < T.b3 ? lerp(1, 0.32, sstep((t - T.b2) / 1.0)) : lerp(lerp(0.32, 0.78, sstep((t - T.b3) / 0.8)), 0.85, fin);
      if (g === 2) return t < T.b3 ? 1 : lerp(lerp(1, 0.78, sstep((t - T.b3) / 0.8)), 0.85, fin);
      if (g === 3) return lerp(1, 0.9, fin);
      return 0.8;
    };
    const ghost = 0.05 * sstep((t - 0.2) / 1.6) * (1 - fin);
    const zoomR = Math.pow(cam.z, 0.55);
    let pi = 0;
    const nodeI = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const c = cls[i], age = t - on[i], L1 = sstep(age / 0.35), e = emph(nGroup[i]);
      const flash = age > 0 ? 1 + 0.9 * Math.exp(-age * 3.2) : 1;
      const fog = 0.78 + 0.22 * (depth[i] + 1) / 2;
      const shimmer = 1 + 0.08 * fin * Math.sin(t * 1.7 + i * 2.3);
      const I = (L1 * e * flash * shimmer + (1 - L1) * ghost) * fog;
      nodeI[i] = L1 * e;
      const r = c.r * zoomR * SS[i] * su * (1 + 0.35 * (flash - 1)) * (L1 > 0 ? lerp(0.45, 1, L1) : 0.45);
      setP(pi++, SX[i], SY[i], r * 6 + 6, r, c.col, I, c.shape, lerp(0.15, 1, L1) * (1 + 0.25 * fin));
    }
    // ripples: a ring that leaves each node as it lights
    for (let i = 0; i < N; i++) { const age = t - on[i], c = cls[i]; const k = clamp(age / 1.1), I = age > 0 && age < 1.1 ? (1 - k) * (1 - k) * 0.7 * emph(nGroup[i]) : 0;
      const r = (c.r * zoomR * su) * (1.2 + 3.2 * s5(k)); setP(pi++, SX[i], SY[i], r * 2 + 24, r, c.col, I, 7, 1); }
    for (const d of dust) { const x = ((d.u * w - cam.cx * cam.z * d.d * sx * 0.3) % w + w) % w, y = ((d.v * h - cam.cy * cam.z * d.d * sy * 0.3) % h + h) % h;
      setP(pi++, x, y, 10, d.s, SILVER, d.b * (0.75 + 0.25 * Math.sin(t * 0.5 + d.ph)) * (1 - 0.5 * fin), 8, 0); }
    for (const a of ['position', 'aSize', 'aR', 'aCol', 'aI', 'aShape', 'aGlow']) pGeo.attributes[a].needsUpdate = true;

    // lines
    const ew = (8 + 3 * Math.min(1.5, cam.z - 1 + 1)) * su;
    for (let k = 0; k < E; k++) {
      const e = G.edges[k], a = eRev[k] ? e[1] : e[0], b = eRev[k] ? e[0] : e[1];
      const ax = SX[a], ay = SY[a], bx = SX[b], by = SY[b], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
      const cx = (ax + bx) / 2 - dy * curve[k], cy = (ay + by) / 2 + dx * curve[k];
      const prog = (t - eT0[k]) / eDur[k], dr = prog <= 0 ? 0 : prog >= 1 ? 1 : s5(prog) * 0.98 + prog * 0.02;
      const ra = cls[a].r * zoomR * SS[a] * su * 1.15, rb = cls[b].r * zoomR * SS[b] * su * 1.15;
      const I = (prog > 0 && len > ra + rb + 3 ? (eGroup[k] === 4 ? 0.34 : lerp(eGroup[k] === 3 ? 0.6 : 0.8, 0.42, fin)) * Math.min(1, emph(eGroup[k]) * 1.1) : 0);
      let pulse = -1; if (prog >= 1) { const q = ((t - eT0[k] - eDur[k]) / ePeriod[k] + ePhase[k]) % 1, travel = Math.min(0.6, (len / 260) / ePeriod[k]); if (q < travel) pulse = q / travel; }
      const ca = cls[a].col, cb = cls[b].col;
      for (let s = 0; s <= SEG; s++) { const u = s / SEG, v = 1 - u;
        const x = v * v * ax + 2 * v * u * cx + u * u * bx, y = v * v * ay + 2 * v * u * cy + u * u * by;
        let tx = 2 * v * (cx - ax) + 2 * u * (bx - cx), ty = 2 * v * (cy - ay) + 2 * u * (by - cy); const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        const o = (k * VE + s * 2);
        ePos[o * 3] = x - ty * ew; ePos[o * 3 + 1] = -(y + tx * ew); ePos[o * 3 + 3] = x + ty * ew; ePos[o * 3 + 4] = -(y - tx * ew);
        for (const vv of [o, o + 1]) { eCol[vv * 3] = lerp(ca[0], cb[0], u); eCol[vv * 3 + 1] = lerp(ca[1], cb[1], u); eCol[vv * 3 + 2] = lerp(ca[2], cb[2], u);
          eDraw[vv] = dr; eI[vv] = I; eLen[vv] = len; ePulse[vv] = pulse; eW[vv] = ew; eTrim[vv * 2] = Math.min(0.45, ra / len); eTrim[vv * 2 + 1] = 1 - Math.min(0.45, rb / len); } }
    }
    for (const a of ['position', 'aCol', 'aDraw', 'aI', 'aLen', 'aPulse', 'aW', 'aTrim']) eGeo.attributes[a].needsUpdate = true;

    // labels, beside their nodes, on the side chosen for this window, kept inside the safe area
    labels.forEach((l, li) => { const m = l.m;
      let a = 0, wi = 0; l.wins.forEach(([a0, a1], k) => { const v = win(t, a0, a1); if (v > a) { a = v; wi = k; } });
      if ((l.idx >= 0 && t < on[l.idx]) || (l.only && l.only !== key)) a = 0;
      const r = a > 0.003 ? labelAt(l, sideOf[key].get(`${li}:${wi}`) || 'r', t, pr, w, h) : null;
      m.visible = !!r; if (!r) return; m.material.opacity = a; m.position.set(r[0], -(r[1] + 6 * (1 - a)), 1); });
    // the count
    for (const k of ['land', 'port']) countBox[k].m.visible = false;
    const cb = countBox[key], ca = sstep((t - T.count) / 0.8);
    if (ca > 0.003) {
      const k = s5((t - T.count) / (T.countEnd - T.count)), n = Math.round(lerp(countAt(onSorted, T.count), N, k)), en = Math.round(lerp(countAt(edSorted, T.count), E, k));
      const s = `${n}/${en}`; if (s !== cb.last) { cb.last = s; paint(cb.m.userData.c, countText(key, n, en)); cb.m.material.map.needsUpdate = true; }
      cb.m.visible = true; cb.m.material.opacity = ca; cb.m.position.set(w / 2, -(L.count.y * sy + 10 * (1 - ca)), 1);
    }
    renderer.render(scene, camera);
  }
  function dispose() { for (const d of disposables) d.dispose(); renderer.dispose(); }
  return { render, dispose };
}

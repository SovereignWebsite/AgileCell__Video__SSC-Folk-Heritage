// Writes data.js beside this file from the cell's research graph (site/data/graph.json). Run by hand, from the
// repository root, whenever the graph changes:  node blocks/scenes/ssc-graph/make-data.mjs
// Keeps only what the scene (or a web explorer) needs: id, visual class, short and full label, map point, and each
// edge with its relation and source. Drops anything off limits on this site, exactly as site/assets/render.js does.
// Apache-2.0. By the ssc-graph block agent (account A), 1 Dec 2026.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..', '..');
const G = JSON.parse(readFileSync(join(root, 'site/data/graph.json'), 'utf8'));
const OFF_LIMITS = /gumrag|bhari\s*gan|\bmask/i; // the site's own filter (site/assets/render.js)
const ok = (...t) => !t.some((x) => x && OFF_LIMITS.test(typeof x === 'string' ? x : JSON.stringify(x)));
// The data map's seven visual classes (site/assets/render.js CLASSES): colour always paired with shape.
const CLASS = { tradition: 'tradition', community: 'community', language: 'language', script: 'language',
  state: 'place', region: 'place', district: 'place', city: 'place', river: 'place', venue: 'place',
  instrument: 'practice', festival: 'practice', role: 'practice', crop: 'practice',
  organisation: 'org', event: 'org', media: 'org', work: 'org', source: 'source' };
const short = (l) => String(l).replace(/\s*\(.*\)\s*$/, '').replace(/ district$/, '');

const nodes = G.nodes.filter((n) => ok(n.label, n.note, n.native));
const idx = new Map(nodes.map((n, i) => [n.id, i]));
const edges = G.edges.filter((e) => idx.has(e.from) && idx.has(e.to) && ok(e.relation));
const srcs = [...new Set(edges.map((e) => e.source))];
const out = {
  read: G.date_read, from: 'site/data/graph.json', note: G.note,
  // [id, type, class, short label, full label, lon, lat, source]
  nodes: nodes.map((n) => [n.id, n.type, CLASS[n.type] || 'org', short(n.label), n.label, n.lon ?? null, n.lat ?? null, n.source || n.url || null]),
  sources: srcs,
  // [from index, to index, relation, source index]
  edges: edges.map((e) => [idx.get(e.from), idx.get(e.to), e.relation, srcs.indexOf(e.source)]),
};
out.count = { nodes: out.nodes.length, edges: out.edges.length,
  nodesWithSource: out.nodes.filter((n) => n[7]).length, edgesWithSource: edges.filter((e) => e.source).length,
  edgesFromBrief: edges.filter((e) => e.source === 'brief').length };
writeFileSync(join(here, 'data.js'), `// Written by make-data.mjs from ${out.from} (read ${out.read}). Do not edit by hand: change the graph and run it again.\nexport const GRAPH = ${JSON.stringify(out)};\n`);
console.log(`data.js: ${out.count.nodes} nodes, ${out.count.edges} edges (${out.count.edgesWithSource} with a source, ${out.count.edgesFromBrief} from the film's brief)`);

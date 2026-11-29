// One renderer for the site's data files, used twice: in the browser (assets/app.js reads site/data/*.json at run
// time) and by tools/site_build.mjs, which bakes the same HTML into each page as the no-JS text. Pure functions:
// data in, HTML string out; no DOM. By the site's developer agent for the SSC folk heritage cell, 29 Nov 2026.

export const REPO = 'https://github.com/SovereignWebsite/AgileCell__Video__SSC-Folk-Heritage';
export const ISSUES = REPO + '/issues';
const BRIEF = REPO + '/blob/dev/film/brief.md';

// Off limits on this site, even where the conservatoire's own pages mention them: the Gumrag dance (one source calls
// it an offering, so it is treated as possibly ritual) and the masked Bhari Gan (sacred: adviser approval needed).
// Any node, edge, quote or name that mentions them is dropped before anything is drawn or listed. The research data
// of 29 Nov 2026 has none; this filter keeps it so if a later file does.
const OFF_LIMITS = /gumrag|bhari\s*gan|\bmask/i;
export const allowed = (...texts) => !texts.some((t) => t && OFF_LIMITS.test(typeof t === 'string' ? t : JSON.stringify(t)));
// No email address on the site (the cell's rule), even inside a quote.
const hasEmail = (s) => /[\w.+-]+@[\w-]+\.[\w.]+/.test(s || '');

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// House style: no em dashes in visible text. A quote that has one keeps its words; only the dash becomes an en dash.
const txt = (s) => esc(String(s ?? '').replace(/\s*\u2014\s*/g, ' \u2013 '));
// Non-ASCII characters in an address are percent-encoded; existing %-escapes are left alone.
const href = (u) => esc(String(u).replace(/[^\x00-\x7F]/g, (c) => encodeURIComponent(c)));

// A short, readable name for a source address.
export function srcName(u) {
  if (!u) return 'source';
  if (u === 'brief') return "the film's brief";
  try {
    const x = new URL(u);
    if (x.hostname === 'as.wikipedia.org') return 'Assamese Wikipedia';
    if (x.hostname.endsWith('wikipedia.org')) return 'Wikipedia: ' + decodeURIComponent(x.pathname.replace('/wiki/', '')).replace(/_/g, ' ');
    if (x.hostname === 'sevensistersconservatoire.org') { const p = x.pathname.replace(/^\/|\/$/g, ''); return 'Conservatoire: ' + (p ? p.split('/').pop().replace(/-/g, ' ') : 'home page'); }
    if (x.hostname.endsWith('blogspot.com')) return 'A. Barua (2015)';
    if (x.hostname === 'sentinelassam.com') return 'The Sentinel (2024)';
    if (x.hostname === 'github.com') return 'this project: ' + x.pathname.split('/').slice(-1)[0];
    return x.hostname.replace(/^www\./, '');
  } catch { return 'source'; }
}
export const src = (u, label) => u === 'brief'
  ? `<a class="src" href="${BRIEF}">the film's brief (not a public source)</a>`
  : `<a class="src" href="${href(u)}">${esc(label || srcName(u))}</a>`;

// The language tag of a native form, from its script label in the data. Unknown stays "und" (undetermined) rather
// than a guess.
export function langOf(form) {
  const s = form.script || '';
  if (/\(Assamese\)/.test(s)) return 'as';
  if (/\(Mising\)/.test(s)) return 'mrg';
  if (/\(Kamtapuri|\(Rajbongshi/.test(s)) return 'rkt';
  return /[ঀ-৿]/.test(form.text || '') ? 'as' : 'und';
}
// A native-script form: always with its language tag, the visible check mark and its source.
export function native(form, { big = false, withSource = true } = {}) {
  if (!form || !form.text || !form.source) return '';
  const beng = /[ঀ-৿]/.test(form.text);
  return `<span class="native${big ? ' native--big' : ''}"><span class="native-text${beng ? ' beng' : ''}" lang="${langOf(form)}">${esc(form.text)}</span>` +
    ` <span class="check">to be checked by a speaker</span>` +
    (withSource ? ` <span class="native-src">${esc(form.script || '')}${form.script ? ', ' : ''}${src(form.source)}</span>` : '') + `</span>`;
}
const uniqForms = (forms) => { const seen = new Set(); return (forms || []).filter((f) => { const k = f.text + '|' + langOf(f); if (seen.has(k)) return false; seen.add(k); return true; }); };
// Where the page's own elements ran together in extraction (a date, then its label: "2027Decision"), a line break
// shows the join; the words are not changed.
const quote = (q, u, cls = '') => `<blockquote class="quote ${cls}"><p>${txt(q).replace(/(\d{4})(?=[A-Z][a-z])/g, '$1<br>')}</p><footer>${src(u)}</footer></blockquote>`;
const dateFmt = (d) => { if (!d) return ''; const [y, m, dd] = d.split('-').map(Number); return `${dd} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}`; };

// ---------- The event (event.json) ----------
export function renderEvent(ev) {
  if (!ev) return '';
  const pick = (sec, claim) => (ev[sec] || []).find((x) => x.claim === claim && allowed(x.quote) && !hasEmail(x.quote));
  const q = (sec, claim, cls) => { const x = pick(sec, claim); return x ? quote(x.quote, x.source, cls) : ''; };
  const read = dateFmt(ev.date_read);
  const help = pick('ways_to_help', 'Collaboration categories');
  const helpList = help ? help.quote.split(/\s*\.\.\.\s*/).filter(Boolean) : [];
  const next = pick('ways_to_help', 'Needed next');
  const nextList = next ? next.quote.split(/\s*\.\.\.\s*/).filter(Boolean) : [];
  return `
<section class="ev-section" aria-labelledby="ev-what">
  <h2 id="ev-what">What it is, in the conservatoire's words</h2>
  <p class="lede">Read on ${esc(read)}. The conservatoire's page plans two events for 2027:</p>
  ${q('plans_2027', 'Two events')}
  ${q('plans_2027', 'Guwahati edition', 'quote--lead')}
  ${q('plans_2027', 'Condition', 'quote--condition')}
</section>
<section class="ev-section" aria-labelledby="ev-where">
  <h2 id="ev-where">Where: still to be decided</h2>
  <p>The get-involved page names Guwahati. The conservatoire's preparations page, updated on 29 November 2026, says the venue is still being chosen, and that the decision to go ahead comes once enough sponsorship is in place:</p>
  ${q('plans_2027', 'Venue still open')}
  ${q('plans_2027', 'Go/no-go')}
  ${q('plans_2027', 'Universities')}
</section>
<section class="ev-section" aria-labelledby="ev-folk">
  <h2 id="ev-folk">Folk traditions, in the conservatoire's words</h2>
  <p>As context only. This site does not say that the workshop will feature Kushan Gaan, Oi Nitom or any other tradition; the conservatoire's own page says how it means to work:</p>
  ${q('plans_2027', 'Folk traditions for 2027')}
  ${q('plans_2027', 'With the community', 'quote--lead')}
  ${q('plans_2027', 'Short films')}
</section>
<section class="ev-section" aria-labelledby="ev-help">
  <h2 id="ev-help">How you could help</h2>
  ${helpList.length ? `<p>The get-involved page lists six ways (${src(help.source)}):</p><ul class="chips">${helpList.map((h) => `<li>${txt(h)}</li>`).join('')}</ul>` : ''}
  ${nextList.length ? `<p>Its preparations page says what is needed next (${src(next.source)}):</p><ul class="chips">${nextList.map((h) => `<li>${txt(h)}</li>`).join('')}</ul>` : ''}
  ${q('ways_to_help', 'Cultural advisers')}
  ${q('plans_2027', 'Reach')}
</section>
<section class="ev-section" aria-labelledby="ev-also">
  <h2 id="ev-also">Also proposed for 2027</h2>
  <p class="when-pair"><span class="when">London, proposed for September 2027.</span> <span class="when">Subject to suitable sponsorship.</span></p>
  ${q('plans_2027', 'London showcase')}
  ${q('plans_2027', 'Broadcast idea')}
</section>
<section class="ev-section" aria-labelledby="ev-context">
  <h2 id="ev-context">Context</h2>
  <h3>The first workshop, October 2026</h3>
  ${q('workshop_2026', 'What it was')}
  ${q('workshop_2026', 'Summary')}
  <h3>Why "Seven Sisters"</h3>
  ${q('seven_sisters', 'Region')}
  <h3>Who runs the conservatoire</h3>
  ${q('organisation', 'Operator')}
  ${q('organisation', 'Partners line')}
</section>`;
}

// ---------- Languages (languages.json) ----------
const split = (name) => { const m = String(name).match(/^([^(]+?)\s*\((.*)\)\s*$/); return m ? [m[1], m[2]] : [name, '']; };
export function renderLanguages(L) {
  if (!L) return '';
  const langs = (L.languages || []).filter((l) => allowed(l));
  const rows = langs.map((l) => {
    const [name, other] = split(l.name);
    const forms = uniqForms(l.native).map((f) => `<li>${native(f)}</li>`).join('');
    return `<tr>
<th scope="row"><span class="lang-name">${txt(name)}</span>${l.family ? `<span class="lang-family">${txt(l.family.split(' > ').join(' › '))}</span>` : ''}</th>
<td data-label="Other names">${txt(other) || '<span class="muted">none given</span>'}</td>
<td data-label="Script, as sourced">${txt(l.script)}</td>
<td data-label="In its own script">${forms ? `<ul class="plain-list">${forms}</ul>` : '<span class="muted">none in a source read</span>'}</td>
<td data-label="Communities">${txt(l.community)}</td>
<td data-label="Where spoken">${txt(l.where)}${l.speakers ? `<span class="lang-family">Speakers: ${txt(l.speakers)}</span>` : ''}</td>
<td data-label="Source">${src(l.source)}</td>
</tr>`;
  }).join('\n');
  const names = (L.names || []).filter((n) => allowed(n)).map((n) => {
    const [name, other] = split(n.name);
    const forms = uniqForms(n.forms);
    return `<li class="name-card">
<div class="name-forms">${forms.map((f) => native(f, { big: true, withSource: false })).join('')}</div>
<div class="name-en"><span class="name-label">${txt(name)}</span>${other ? `<span class="muted"> (${txt(other)})</span>` : ''}
<span class="name-srcs">${forms.map((f) => `${esc(f.script)}: ${src(f.source)}`).join('; ')}</span>
${n.meaning ? `<span class="name-meaning">${/^["“]/.test(n.meaning.quote) ? txt(n.meaning.quote) : `“${txt(n.meaning.quote)}”`} ${src(n.meaning.source)}</span>` : ''}
${n.note ? `<span class="name-note">${txt(n.note)}</span>` : ''}</div>
</li>`;
  }).join('\n');
  const use = (L.community_language_use || []).filter((c) => allowed(c)).map((c) => `<li><strong>${txt(c.community || c.tradition)}</strong>: “${txt(c.quote)}” ${src(c.source)}</li>`).join('');
  return `
<p class="caution"><strong>Read ${esc(dateFmt(L.date_read))}.</strong> ${txt(L.caution || '')}</p>
<h2 id="lang-table">Three languages</h2>
<div class="table-wrap"><table class="lang-table">
<caption class="visually-hidden">Languages of the communities in the film, with their scripts and sources</caption>
<thead><tr><th scope="col">Language</th><th scope="col">Other names</th><th scope="col">Script, as sourced</th><th scope="col">In its own script</th><th scope="col">Communities</th><th scope="col">Where spoken</th><th scope="col">Source</th></tr></thead>
<tbody>
${rows}
</tbody></table></div>
<h2 id="lang-names">Names in their own script</h2>
<p>Each form is copied from the page cited beside it, never transliterated or guessed. Every one is still to be checked by a speaker.</p>
<ul class="name-grid">
${names}
</ul>
${use ? `<h2 id="lang-use">How the communities use language</h2><ul class="quote-list">${use}</ul>` : ''}
${(L.not_found || []).length ? `<h2 id="lang-missing">Not found in a source</h2><p>No form is shown for these, because no source read gives one:</p><ul class="plain-list bullets">${L.not_found.map((x) => `<li>${txt(x)}</li>`).join('')}</ul>` : ''}`;
}

// Native forms for one name on the home page and elsewhere (from languages.json "names").
export function renderNamesFor(L, match) {
  const n = (L?.names || []).find((x) => allowed(x) && x.name.toLowerCase().startsWith(match.toLowerCase()));
  if (!n) return '';
  return uniqForms(n.forms).filter((f) => /[ঀ-৿]/.test(f.text)).slice(0, 1).map((f) => native(f, { big: true })).join('');
}

// ---------- The data map (graph.json) ----------
// Each node type joins one of seven visual classes: colour always paired with shape.
export const CLASSES = [
  { id: 'tradition', name: 'Traditions', shape: 'circle', types: ['tradition'] },
  { id: 'community', name: 'Communities', shape: 'square', types: ['community'] },
  { id: 'language', name: 'Languages and scripts', shape: 'triangle', types: ['language', 'script'] },
  { id: 'place', name: 'Places', shape: 'diamond', types: ['state', 'region', 'district', 'city', 'river', 'venue'] },
  { id: 'practice', name: 'Instruments, roles and the festival', shape: 'hexagon', types: ['instrument', 'festival', 'role', 'crop'] },
  { id: 'org', name: 'Organisations, events, media and the film', shape: 'pentagon', types: ['organisation', 'event', 'media', 'work'] },
  { id: 'source', name: 'Sources', shape: 'ring', types: ['source'] },
];
export const classOf = (type) => (CLASSES.find((c) => c.types.includes(type)) || CLASSES[5]).id;
export const shortLabel = (l) => String(l).replace(/\s*\(.*\)\s*$/, '');

export function prepareGraph(G) {
  const nodes = (G?.nodes || []).filter((n) => allowed(n.label, n.note, n.native));
  const ids = new Set(nodes.map((n) => n.id));
  const edges = (G?.edges || []).filter((e) => ids.has(e.from) && ids.has(e.to) && allowed(e.relation));
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const links = Object.fromEntries(nodes.map((n) => [n.id, []]));
  for (const e of edges) { links[e.from].push({ dir: 'out', other: e.to, e }); links[e.to].push({ dir: 'in', other: e.from, e }); }
  return { nodes, edges, byId, links, note: G?.note, date_read: G?.date_read };
}
// The conservatoire's page says it is "exploring" these traditions for 2027; that is not a programme.
const EXPLORING = 'exploring tradition';
export function relationText(l, g) {
  const o = g.byId[l.other];
  const rel = l.dir === 'out' ? l.e.relation : `${l.e.relation} (from ${shortLabel(o.label)})`;
  return rel;
}
export function nodeDetail(g, id, { buttons = false } = {}) {
  const n = g.byId[id]; if (!n) return '';
  const cls = classOf(n.type);
  const ls = g.links[id].filter((l) => g.byId[l.other].type !== 'source' || l.e.relation !== 'described in');
  const described = g.links[id].filter((l) => l.e.relation === 'described in');
  const sources = [...new Set([n.source, n.url, n.coord_source, ...ls.map((l) => l.e.source)].filter(Boolean))];
  const item = (l) => {
    const o = g.byId[l.other];
    const name = buttons ? `<button type="button" class="node-link" data-node="${esc(o.id)}">${esc(shortLabel(o.label))}</button>` : `<a href="#n-${esc(o.id)}">${esc(shortLabel(o.label))}</a>`;
    const phrase = l.dir === 'out' ? `${txt(l.e.relation)} ${name}` : `${name} ${txt(l.e.relation)} this`;
    const caveat = l.e.relation === EXPLORING ? ' <span class="caveat">exploring, not a programme: the conservatoire says it will only present a tradition with the community that keeps it</span>' : '';
    return `<li>${phrase}${caveat} <span class="via">(${src(l.e.source)})</span></li>`;
  };
  return `<div class="node-detail" data-class="${cls}">
<p class="node-type"><span class="sw sw-${cls}" aria-hidden="true"></span>${esc(n.type)}</p>
<h3 class="node-title">${esc(n.label)}</h3>
${n.native ? `<p>${native(n.native)}</p>` : ''}
${n.note ? `<p class="node-note">${txt(n.note)}</p>` : ''}
${n.when ? `<p class="node-note">When: ${txt(n.when)}</p>` : ''}
${n.url ? `<p class="node-note">Address: ${src(n.url, n.url)}</p>` : ''}
${n.coord_note ? `<p class="node-note muted">Point on the diagram: ${txt(n.coord_note)} (schematic, not a border).</p>` : ''}
${ls.length ? `<p class="node-sub">Connections (${ls.length})</p><ul class="conn">${ls.map(item).join('')}</ul>` : ''}
${described.length ? `<p class="node-sub">${n.type === 'source' ? 'Describes' : 'Described in'} (${described.length})</p><ul class="conn">${described.map(item).join('')}</ul>` : ''}
${sources.length ? `<p class="node-sub">Sources</p><ul class="conn">${sources.map((s) => `<li>${src(s)}</li>`).join('')}</ul>` : ''}
</div>`;
}
export function renderGraphList(G) {
  const g = prepareGraph(G);
  const groups = CLASSES.map((c) => {
    const ns = g.nodes.filter((n) => classOf(n.type) === c.id).sort((a, b) => a.label.localeCompare(b.label));
    if (!ns.length) return '';
    // Each group folds, so the page stays readable; the text is in the page either way (the source of truth).
    return `<details class="graph-group"${c.id === 'tradition' || c.id === 'community' ? ' open' : ''}>
<summary><h3><span class="sw sw-${c.id}" aria-hidden="true"></span>${esc(c.name)} <span class="count">${ns.length}</span></h3></summary>
<ul class="graph-list">${ns.map((n) => `<li id="n-${esc(n.id)}">${nodeDetail(g, n.id).replace('<h3 class="node-title">', '<h4 class="node-title">').replace('</h3>', '</h4>')}</li>`).join('\n')}</ul>
</details>`;
  }).join('\n');
  return `<p class="graph-meta"><span class="mono">${g.nodes.length}</span> nodes, <span class="mono">${g.edges.length}</span> connections, read ${esc(dateFmt(g.date_read))}. ${txt(g.note || '')}</p>\n${groups}`;
}
export function renderLegend() {
  return `<ul class="legend">${CLASSES.map((c) => `<li><svg class="legend-mark" viewBox="-12 -12 24 24" width="24" height="24" aria-hidden="true" focusable="false">${shapePath(c.shape, 8, `n-${c.id}`)}</svg>${esc(c.name)}</li>`).join('')}</ul>`;
}
export function shapePath(shape, r, cls) {
  const poly = (k, rot = -Math.PI / 2) => Array.from({ length: k }, (_, i) => { const a = rot + (i * 2 * Math.PI) / k; return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`; }).join(' ');
  switch (shape) {
    case 'circle': return `<circle class="${cls}" r="${r}"/>`;
    case 'square': return `<rect class="${cls}" x="${-r * 0.85}" y="${-r * 0.85}" width="${r * 1.7}" height="${r * 1.7}"/>`;
    case 'triangle': return `<polygon class="${cls}" points="${poly(3)}" transform="translate(0 ${r * 0.15})"/>`;
    case 'diamond': return `<polygon class="${cls}" points="${poly(4)}"/>`;
    case 'hexagon': return `<polygon class="${cls}" points="${poly(6, 0)}"/>`;
    case 'pentagon': return `<polygon class="${cls}" points="${poly(5)}"/>`;
    default: return `<circle class="${cls}" r="${r * 0.7}"/>`;
  }
}

// ---------- Sources (sources.json plus the film's and the making-of's own) ----------
export function renderSources({ sources = [], film, making, event, languages, graph }) {
  const byUrl = Object.fromEntries((sources || []).map((s) => [s.url, s]));
  const urlsIn = (o) => { const out = new Set(); const walk = (v) => { if (!v) return; if (typeof v === 'string') { if (/^https?:\/\//.test(v)) out.add(v); } else if (Array.isArray(v)) v.forEach(walk); else if (typeof v === 'object') Object.values(v).forEach(walk); }; walk(o); return [...out]; };
  const filmSrc = film ? [...new Map(film.scenes.flatMap((s) => s.sources).map((s) => [s.url, s])).values()] : [];
  const row = (u, fallback) => {
    const s = byUrl[u];
    const title = s ? s.title : fallback?.title ? `${fallback.title}${fallback.publisher ? ', ' + fallback.publisher : ''}` : srcName(u);
    const read = s?.date_read ? `read ${dateFmt(s.date_read)}` : fallback?.read || 'read date not recorded';
    return `<li><a href="${href(u)}">${txt(title)}</a> <span class="read">${esc(read)}</span></li>`;
  };
  const group = (id, name, intro, items) => items.length ? `<section class="src-group" aria-labelledby="sg-${id}"><h2 id="sg-${id}">${esc(name)} <span class="count">${items.length}</span></h2>${intro ? `<p>${intro}</p>` : ''}<ul class="src-list">${items.join('')}</ul></section>` : '';
  const filmRows = filmSrc.map((s) => row(s.url, { ...s, read: 'cited in the film\'s scene list of 29 November 2026' }));
  const ev = urlsIn(event).filter((u) => allowed(u)).map((u) => row(u));
  const lg = urlsIn(languages).map((u) => row(u));
  const gr = urlsIn(graph).map((u) => row(u));
  const mk = (making?.files || []).map((f) => `<li><a href="${href(f.url)}">${txt(f.title)}</a> <span class="read">${esc(f.read || '')}</span></li>`);
  const used = new Set([...filmSrc.map((s) => s.url), ...urlsIn(event), ...urlsIn(languages), ...urlsIn(graph)]);
  const rest = (sources || []).filter((s) => !used.has(s.url) && allowed(s.title)).map((s) => row(s.url));
  return group('film', 'The film', 'Every fact in "One string, many fields" and where it comes from.', filmRows) +
    group('event', 'The event', '', ev) +
    group('languages', 'Languages', '', lg) +
    group('map', 'Data map', 'Each connection on the map names its own source; these are all of them.', gr) +
    group('making', 'How it was made', "This project's own files and commits.", mk) +
    group('other', 'Also read for the research', 'Read for the research but not cited on these pages.', rest);
}

// ---------- How it was made (making.json, made by tools/site_build.mjs from film2/data.js) ----------
export function renderMaking(M) {
  if (!M) return '';
  const fig = (f) => `<a class="fig" href="${href(f.url)}"><span class="fig-n">${esc(f.n)}</span><span class="fig-l">${esc(f.label)}</span></a>`;
  const steps = M.workflow.map((s) => `<li class="step"><h3>${esc(s.title)}</h3><p>${txt(s.text)}</p>${s.figures?.length ? `<div class="figs">${s.figures.map(fig).join('')}</div>` : ''}${s.list ? `<ul class="step-list">${s.list.map((x) => `<li>${x.url ? `<a href="${href(x.url)}">${esc(x.name)}</a>` : `<strong>${esc(x.name)}</strong>`}${x.what ? `: ${txt(x.what)}` : ''}</li>`).join('')}</ul>` : ''}</li>`).join('\n');
  const tl = (rows, repo) => `<ol class="timeline">${rows.map((r) => `<li><span class="t mono">${esc(r.t)}</span> <span class="who">${esc(r.who)}</span> ${r.url ? `<a href="${href(r.url)}">${txt(r.what)}</a>` : txt(r.what)}</li>`).join('')}</ol>`;
  return `<ol class="workflow">\n${steps}\n</ol>
<h2 id="mk-timelines">One afternoon, commit by commit</h2>
<p>Every step is a commit, signed by the agent that made it. Times are UTC, 29 November 2026; each line links to its commit.</p>
<div class="timelines" data-timeline>
<section aria-labelledby="tl-studio"><h3 id="tl-studio">The studio repository <span class="count">${M.timeline_studio.length}</span></h3>${tl(M.timeline_studio)}</section>
<section aria-labelledby="tl-cell"><h3 id="tl-cell">The cell repository <span class="count">${M.timeline_cell.length}</span></h3>${tl(M.timeline_cell)}</section>
</div>
<h2 id="mk-voice">The voice, line by line</h2>
<p>${txt(M.voice_line)} ${M.voice_src ? `(${src(M.voice_src.url, M.voice_src.label)})` : ''}</p>
<ul class="waves">${M.waves.map((w) => `<li><svg class="wave" viewBox="0 0 ${w.env.length * 4} 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${w.env.map((v, i) => `M${i * 4 + 2} ${(20 - v * 18).toFixed(1)}V${(20 + v * 18).toFixed(1)}`).join('')}"/></svg><span class="wave-meta"><strong>${esc(w.scene)}</strong> <span class="mono">${esc(w.seconds)} s, ${esc(w.words)} words</span></span><span class="wave-text">${txt(w.text)}</span></li>`).join('')}</ul>`;
}

// ---------- Transcripts (film.json, making.json) ----------
export function renderTranscript(scenes) {
  return `<ol class="transcript">${scenes.filter((s) => s.narration || s.on_screen).map((s) => `<li><p class="tr-title">${esc(s.title)}</p>${s.narration ? `<p class="tr-voice"><span class="tr-k">Voice (made by AI)</span> ${txt(s.narration)}</p>` : '<p class="tr-voice"><span class="tr-k">Voice</span> none</p>'}${s.on_screen ? `<p class="tr-screen"><span class="tr-k">On screen</span> ${txt(s.on_screen)}</p>` : ''}</li>`).join('')}</ol>`;
}

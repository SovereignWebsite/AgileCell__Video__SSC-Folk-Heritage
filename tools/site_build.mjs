#!/usr/bin/env node
// Build the cell's website pages from one shell, and bake each page's no-JS text from the data files with the same
// renderer the browser uses (site/assets/render.js). Run from the repository root after the data or words change:
//   node tools/site_build.mjs
// It writes: site/data/film.json and site/data/making.json (derived from film/ and film2/; the research files in
// site/data/ are read, never written), the pages index, video, making, event, languages, map, sources, and the board
// page's shell (its lists stay board.py's); then it runs tools/board.py and tools/join_page.py.
// By the site's developer agent for the SSC folk heritage cell, 29 Nov 2026.
import { readFileSync, writeFileSync, mkdirSync, existsSync, cpSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname } from 'node:path';

const R = await import('data:text/javascript;base64,' + Buffer.from(readFileSync('site/assets/render.js', 'utf8')).toString('base64'));
const { esc, src, REPO, ISSUES } = R;
const HOST = 'https://ssc-folk-heritage.video.cells.sovereignweb.site';
const STUDIO = 'https://github.com/SovereignWebsite/Site__Agent__Studio';
const STUDIO_BRANCH = STUDIO + '/blob/work/c.productions-ssc/site/productions';
const J = (f) => JSON.parse(readFileSync(f, 'utf8'));
const opt = (f) => (existsSync(f) ? J(f) : null);
const write = (f, s) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); };
const blob = (p) => `${REPO}/blob/dev/${p}`;

// ---------- derived data: the film ----------
const v03 = J('film/v0.4/scenes.json');
const film = {
  about: 'Derived from film/v0.4/scenes.json by tools/site_build.mjs: the scenes, their words and their sources.',
  title: v03.title, version: v03.version, voice: v03.voice,
  scenes: v03.scenes.filter((s) => s.id !== 'thumb').map((s) => ({ id: s.id, title: s.title, narration: s.narration, on_screen: s.on_screen, sources: s.sources.map(({ url, title, publisher }) => ({ url, title, publisher })) })),
};
write('site/data/film.json', JSON.stringify(film, null, 1) + '\n');

// ---------- the live film (B17): the Studio's player plays film/<LIVE>/scenes.json in the browser ----------
// The player (site/player/player2.js, Apache-2.0, from Site__Agent__Studio) imports each scene from ../lab/<id>/scene.js,
// so the scenes are copied from film/scenes/ to site/lab/, and the version's scenes.json and voice to site/video/live/.
// film/ stays the one source: edit there, run this build, and the site plays the change.
const LIVE = 'v0.5';
const live = J(`film/${LIVE}/scenes.json`);
rmSync('site/lab', { recursive: true, force: true }); rmSync('site/blocks', { recursive: true, force: true }); rmSync('site/video/live', { recursive: true, force: true });
cpSync('film/scenes', 'site/lab', { recursive: true }); // the scenes, and the Inter font they load from ../newsreel-desk/fonts (OFL 1.1), at the Studio's paths
mkdirSync('site/video/live/audio', { recursive: true });
for (const s of live.scenes) if (s.audio) cpSync(`film/${LIVE}/${s.audio}`, `site/video/live/${s.audio}`);
write('site/video/live/scenes.json', JSON.stringify(live, null, 1) + '\n');
const liveLen = live.scenes.reduce((a, s) => a + s.seconds, 0);
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;

// ---------- derived data: the making-of ----------
const { DATA: D } = await import('data:text/javascript;base64,' + Buffer.from(readFileSync('film2/data.js', 'utf8')).toString('base64'));
const mk2 = J('film2/v0.2/scenes.json');
const log = (dir, ref) => { try { return execFileSync('git', ['-C', dir, 'log', ref, '--format=%H%x1f%s'], { encoding: 'utf8' }).split('\n').filter(Boolean).map((l) => l.split('\x1f')); } catch { return []; } };
const cellLog = log('.', 'origin/dev'); const studioLog = log('/home/user/Site__Agent__Studio', 'origin/work/c.productions-ssc');
const commitUrl = (logRows, base, what) => { const m = logRows.find(([, s]) => s === what); return m ? `${base}/commit/${m[0]}` : ''; };
const who = (w) => w.replace(/\s*\(.*?\)/, '');
const down = (env, k = 2) => Array.from({ length: Math.ceil(env.length / k) }, (_, i) => Math.max(...env.slice(i * k, i * k + k)));
const making = {
  about: 'Derived from film2/data.js (the real project data) by tools/site_build.mjs; each figure links to its source file or commit.',
  workflow: [
    { title: 'The ask', text: "It began with a request: research for the Seven Sisters Conservatoire from the requester, and Dinis Cruz's word to make a film from it here, with the whole workflow. The brief sets the point, the audience, the rules and the length.", figures: [{ n: '1', label: 'brief', url: blob('film/brief.md') }, { n: '1', label: 'treatment', url: blob('film/treatment.md') }] },
    { title: 'The cell', text: 'An Agile Cell is a small team of agents with one person thinking across it. Each agent keeps to its lane; the film lead calls on sub-agents for the scenes, the critique and the synthetic viewers.', figures: [{ n: String(D.agents.length), label: 'agents', url: blob('film2/data.js') }, { n: String(D.subagents.length), label: 'sub-agents', url: blob('film2/data.js') }], list: D.agents.map((a) => ({ name: a.id, what: a.lane })) },
    { title: 'Three repositories', text: "The factory made the cell's repository and website, the studio holds the player and tools, and the cell keeps every version.", figures: [{ n: String(D.repos.length), label: 'repositories', url: blob('film2/data.js') }], list: D.repos.map((r) => ({ name: r.id, what: r.role, url: `https://github.com/SovereignWebsite/${r.id}` })) },
    { title: 'The rules', text: 'Every fact came from a public source. The sacred card was left out, card 2 keeps to the songs and the sowing festival, and every mention of the workshop says subject to suitable sponsorship.', figures: [{ n: '0', label: 'sacred material', url: blob('film/brief.md') }] },
    { title: 'The pictures', text: 'Three scene-builder agents drew every frame in code: no photographs, no people. Only light, line, land and water; performers are lights.', figures: [{ n: '3', label: 'scenes drawn in code', url: blob('film/v0.3/scenes.json') }, { n: '0', label: 'photographs', url: blob('film/brief.md') }] },
    { title: 'The sound', text: `The voice is made by AI, and says so: ${D.voice.provider} ${D.voice.model}, ${D.voice.voice}, one pace (${D.voice.pace}), one loudness (${D.voice.loudness}), timed to each scene. Music: ${D.voice.music}. No machine should imitate songs that belong to living communities.`, figures: [{ n: '-18', label: 'LUFS, every line', url: `${STUDIO_BRANCH}/_build/voice.py` }, { n: '0', label: 'music', url: blob('film/brief.md') }] },
    { title: 'The render', text: `${D.render.how[0].toUpperCase()}${D.render.how.slice(1)}.`, figures: [{ n: '30', label: 'frames a second', url: `${STUDIO_BRANCH}/_build/render.js` }] },
    { title: 'The rounds', text: `Thirty frames per version went to ${D.rounds.reviewers.join(', ')}. Three versions in one afternoon, every note answered in the open.`, figures: [{ n: String(D.rounds.frames_per_version), label: 'review frames a version', url: `${REPO}/tree/dev/film/v0.3/review-frames` }, { n: String(D.rounds.reviewers.length), label: 'reviewers', url: `${REPO}/tree/dev/film/v0.1/reviews` }, { n: String(D.versions.length), label: 'versions', url: `${REPO}/tree/dev/film` }], list: D.versions.map((v) => ({ name: `${v.v}, ${v.seconds} s`, what: v.notes, url: blob(`film/${v.v}/scenes.json`) })) },
    { title: 'The yes', text: 'Nothing is published until the owner approves the exact version. And the cell is made to be forked, so the requester\'s own agents can take it from here.', figures: [{ n: '1', label: "owner's yes per version", url: blob('RELEASES.md') }, { n: '1', label: 'fork guide', url: blob('FORKING.md') }] },
  ],
  timeline_studio: D.timeline_studio.map((r) => ({ t: r.t, who: who(r.who), what: r.what, url: commitUrl(studioLog, STUDIO, r.what) })),
  timeline_cell: D.timeline_cell.map((r) => ({ t: r.t, who: who(r.who), what: r.what, url: commitUrl(cellLog, REPO, r.what) })),
  voice_line: `The real voice lines of v0.4, drawn from their sound files: ${D.voice.format}, ${D.voice.lead_s} s before each line and ${D.voice.tail_s} s after.`,
  voice_src: { url: blob('film2/data.js'), label: 'film2/data.js' },
  waves: D.waves.map((w) => ({ scene: w.scene, seconds: w.seconds, words: w.words, text: w.text, env: down(w.env) })),
  // The transcript is the film's own captions file, so it matches the cut that plays.
  transcript: existsSync('site/video/making-of/captions.en.vtt') ? readFileSync('site/video/making-of/captions.en.vtt', 'utf8').split(/\n\s*\n/).map((b) => b.trim().split('\n')).filter((l) => l.some((x) => x.includes('-->'))).map((l) => { const i = l.findIndex((x) => x.includes('-->')); const t = l[i].split(' ')[0].replace(/^00:/, '').replace(/\.\d+$/, ''); return { title: t, narration: l.slice(i + 1).join(' ') }; }) : mk2.scenes.filter((s) => s.id !== 'thumb').map((s) => ({ title: s.title || s.id, narration: s.narration, on_screen: s.on_screen })),
  files: [
    { title: 'film2/data.js: the real project data (agents, lanes, repositories, timelines, voice)', url: blob('film2/data.js'), read: 'generated 29 November 2026' },
    { title: 'film2/brief.md and film2/treatment.md: the making-of brief and script', url: blob('film2/treatment.md'), read: '29 November 2026' },
    { title: 'film/brief.md: the first film\'s brief and its rules', url: blob('film/brief.md'), read: '29 November 2026' },
    { title: 'film/v0.1/reviews: the critic and the synthetic viewers', url: `${REPO}/tree/dev/film/v0.1/reviews`, read: '29 November 2026' },
    { title: '_build/voice.py: the voice pipeline (the studio)', url: `${STUDIO_BRANCH}/_build/voice.py`, read: '29 November 2026' },
    { title: '_build/render.js: the frame-by-frame render (the studio)', url: `${STUDIO_BRANCH}/_build/render.js`, read: '29 November 2026' },
    { title: 'The cell repository\'s history', url: `${REPO}/commits/dev`, read: '29 November 2026' },
  ],
};
write('site/data/making.json', JSON.stringify(making, null, 1) + '\n');

// ---------- the research data (read only) ----------
const event = opt('site/data/event.json'), languages = opt('site/data/languages.json'), graph = opt('site/data/graph.json'), sources = opt('site/data/sources.json') || [];
const g = R.prepareGraph(graph);

// ---------- the shell ----------
const NAV = [['/#films', 'Films', 'home'], ['/making/', 'How it was made', 'making'], ['/event/', 'The event', 'event'], ['/languages/', 'Languages', 'languages'], ['/map/', 'Data map', 'map'], ['/sources/', 'Sources', 'sources']];
const DESIGNS = [['night', 'Night', 'Lamp light on indigo: a stage in the dark'], ['river', 'River', 'The fields at dusk, in flowing bands'], ['dawn', 'Dawn', 'A printed programme at first light'], ['scripts', 'Scripts', 'The names in their own script, large and quiet'], ['atlas', 'Atlas', 'The data map first, the films beside it']];
const FAMILY = `<details class="family-credit">
  <summary>Sovereign Website</summary>
  <ul>
    <li><a href="/start/">Start here</a></li>
    <li><a href="/agents/">Use with your AI</a></li>
    <li class="family-gap"><a href="/admin/">How this site was made</a></li>
    <li><a href="https://sovereignwebsite.ai/">Sovereign Website</a></li>
    <li><a href="https://sovereignwebsite.org/">Principles</a></li>
    <li><a href="https://sovereignwebsite.site/">Hosted</a></li>
    <li><a href="https://hub.sovereignweb.site/">Hub</a></li>
    <li><a href="https://agents.sovereignweb.site/">Agents</a></li>
    <li><a href="https://vault.sovereignwebsite.site/">Vault</a></li>
    <li><a href="https://agenticcells.ai/">AgentiCCells</a></li>
    <li><a href="https://riskmandate.ai/">RiskMandate</a></li>
    <li><a href="https://newsroom.sgit.ai/">Newsroom</a></li>
  </ul>
</details>`;
const CORRECTIONS = `<footer>
<p class="corrections"><span class="corrections-mark" aria-hidden="true"></span>If you are from the Koch-Rajbongshi or Mising communities and something here is wrong, please <a href="${ISSUES}">tell us on GitHub</a>, or without an account through the conservatoire's public <a href="https://sevensistersconservatoire.org/get-involved/">get-involved form</a> (read 29 November 2026). Corrections from the communities come first.</p>
</footer>`;
function shell({ id, path, title, desc, body, scripts = [] }) {
  const full = id === 'home' ? 'One string, many fields: two folk traditions of Assam' : `${title}: One string, many fields`;
  const url = HOST + path;
  return `<!doctype html>
<html lang="en-GB" data-design="night">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="One string, many fields">
<meta property="og:locale" content="en_GB">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${HOST}/assets/share/card-1200x630.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="One string, many fields: an amber string over a river of fields at night">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(full)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${HOST}/assets/share/card-1200x630.jpg">
<link rel="canonical" href="${url}">
<link rel="preload" href="/assets/fonts/inter-latin-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
<script src="/assets/design.js"></script>
${scripts.map((s) => `<script type="module" src="${s}"></script>`).join('\n')}
</head>
<body class="page-${id}">
<a class="skip" href="#main">Skip to content</a>
<svg class="river-line" viewBox="0 0 60 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M30 0 C 6 90, 54 160, 30 250 S 4 410, 30 500 S 56 660, 30 750 S 6 910, 30 1000"/></svg>
<header class="site-head">
<div class="head-in">
  <a class="brand" href="/"><span class="brand-mark" aria-hidden="true"></span><span class="brand-text">One string, many fields</span></a>
  <nav class="site-nav" aria-label="Main">
    <ul>${NAV.map(([h, t, k]) => `<li><a href="${h}"${k === id ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul>
  </nav>
  <div class="design-switch" data-design-switch hidden>
    <details>
      <summary><span class="ds-k">Design<span class="visually-hidden">:</span></span> <span class="ds-v" data-design-name>Night</span></summary>
      <fieldset class="ds-panel">
        <legend>Design</legend>
${DESIGNS.map(([v, n, idea]) => `        <label class="ds-opt"><input type="radio" name="design" value="${v}"${v === 'night' ? ' checked' : ''}><span class="ds-name">${n}</span><span class="ds-idea">${idea}</span></label>`).join('\n')}
      </fieldset>
    </details>
  </div>
  ${FAMILY}
</div>
</header>
${body}
<footer class="site-foot">
<div class="foot-in">
  <p class="foot-brand"><span class="brand-mark" aria-hidden="true"></span>One string, many fields</p>
  <ul class="foot-lines">
    <li>A draft for review; not yet approved by the Seven Sisters Conservatoire</li>
    <li>Made by the Studio's agents for a volunteer's planning</li>
    <li>Drawn in code · voices made by AI</li>
    <li>No cookies, no tracking</li>
  </ul>
  <p class="foot-note">This is not the conservatoire's website and does not speak for it. Its own page for the 2027 events: <a href="https://sevensistersconservatoire.org/get-involved/">sevensistersconservatoire.org/get-involved</a>. Owner of this site: Dinis Cruz. Fonts: Inter and Noto Sans Bengali, under the <a href="/assets/fonts/OFL-NotoSansBengali.txt">SIL Open Font License</a>.</p>
  <nav class="site-links" aria-label="About this site">
    <a href="/video/#main">Every version</a>
    <a href="/board/">Board</a>
    <a href="/join/">Join the cell</a>
    <a href="/start/">Start here</a>
    <a href="/agents/">Use with your AI</a>
    <a href="/admin/">How this site was made</a>
    <a href="/policy/">How this site is governed</a>
  </nav>
  <p class="foot-src">Source: <a href="${REPO}">github.com/SovereignWebsite/AgileCell__Video__SSC-Folk-Heritage</a></p>
</div>
</footer>
</body>
</html>
`;
}

// ---------- shared pieces ----------
const fmtLen = (s) => `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`;
const V = { dir: 'v0.5', file: 'one-string-many-fields-v0.5-draft.mp4', poster: 'poster.jpg', len: 95.0 };
const H = { dir: 'v0.5-horizontal', file: 'one-string-many-fields-v0.5-horizontal-draft.mp4', poster: 'poster.jpg', len: 95.0 };
const hasH = existsSync(`site/video/${H.dir}/${H.file}`);
const video = ({ base, f, w, h, label, cls }) => `<video class="${cls}" controls preload="metadata" playsinline width="${w}" height="${h}" poster="${base}${f.dir}/${f.poster}" aria-label="${esc(label)}" data-duration-for><source src="${base}${f.dir}/${f.file}" type="video/mp4"><track kind="captions" src="${base}${f.dir}/captions.en.vtt" srclang="en" label="English" default><p>Your browser cannot play this film here. <a href="${base}${f.dir}/${f.file}">Download it</a> (MP4).</p></video>`;
const soon = ({ base, path, w, h, label, cls, text }) => `<video class="${cls}" controls preload="metadata" playsinline width="${w}" height="${h}" aria-label="${esc(label)}" hidden data-src="${base}${path}.mp4" data-poster="${base}${dirname(path)}/poster.jpg" data-track="${base}${dirname(path)}/captions.en.vtt" data-duration-for><p>${esc(text)}</p></video>
<div class="film-soon" data-soon><span class="soon-line" aria-hidden="true"></span><p class="soon-k">Coming soon</p><p class="soon-t">${esc(text)}</p></div>`;
const filmMeta = ({ title, kind, len, transcript, extra = '' }) => `<figcaption class="film-cap">
<h3 class="film-title">${title}</h3>
<p class="film-meta"><span>${kind}</span><span data-duration>${len}</span><span class="ai">Voice made by AI</span><span>English captions</span></p>
<p class="film-links"><a href="${transcript}">Read the transcript</a>${extra}</p>
</figcaption>`;
const whenPair = (a, b = 'Subject to suitable sponsorship.') => `<p class="when-pair"><span class="when">${a}</span> <span class="when">${b}</span></p>`;
const mainOpen = (extra = '') => `<main id="main"${extra}>`;

// ---------- Home ----------
const nameFor = (m) => R.renderNamesFor(languages, m);
const home = shell({
  id: 'home', path: '/', title: 'Home', scripts: ['/assets/app.js'],
  desc: 'A short film about two folk traditions of Assam, Kushan Gaan and Oi Nitom, drawn in code: a draft for review, made by the Studio\'s agents for a volunteer\'s planning.',
  body: `${mainOpen()}
<section class="band hero" aria-labelledby="h1">
<div class="in">
  <p class="eyebrow">A short film · a draft for review</p>
  <h1 id="h1">One string, many fields</h1>
  <p class="lede">Two folk traditions of Assam, drawn in code: the one-string bena that leads Kushan Gaan, and Oi Nitom, the love songs sung across the fields.</p>
</div>
</section>
<div class="stage">
<section class="band films-band" id="films" aria-labelledby="films-h">
<div class="in">
  <h2 id="films-h" class="band-label">The films</h2>
  <div class="films">
    <figure class="film film--v">
      <div class="film-frame">${video({ base: '/video/', f: V, w: 540, h: 960, label: 'One string, many fields, vertical draft v0.5', cls: 'film-video' })}</div>
      ${filmMeta({ title: 'One string, many fields', kind: 'Vertical, draft v0.5', len: fmtLen(V.len), transcript: '/video/#transcript' })}
    </figure>
    <figure class="film film--h">
      <div class="film-frame">${hasH ? video({ base: '/video/', f: H, w: 960, h: 540, label: 'One string, many fields, landscape draft v0.5', cls: 'film-video' }) : soon({ base: '/video/', path: `${H.dir}/${H.file.replace('.mp4', '')}`, w: 960, h: 540, label: 'One string, many fields, landscape draft v0.5', cls: 'film-video', text: 'The landscape cut of v0.5 is coming soon.' })}</div>
      ${filmMeta({ title: 'One string, many fields', kind: 'Landscape, draft v0.5', len: fmtLen(H.len), transcript: '/video/#transcript', extra: ' · <a href="/video/#main">Every version</a>' })}
    </figure>
  </div>
  <p class="films-note"><a href="/drafts/">Draft films for review</a>: every film the team is making, newest version first. Drafts, not approved.</p>
  <p class="films-note">Both cuts are drafts for review: the names are still to be checked with the communities, and the film is not yet approved by the Seven Sisters Conservatoire. There is no music, by rule: no machine should imitate songs that belong to living communities.</p>
</div>
</section>
<section class="band atlas-band" aria-labelledby="atlas-h">
<div class="in">
  <h2 id="atlas-h" class="band-label">How it connects</h2>
  <div class="mini-map" data-minimap>
    <p class="mini-fallback">The data map links the traditions, communities, languages, places and organisations behind the film: ${g.nodes.length} nodes and ${g.edges.length} connections, each with its source.</p>
  </div>
  <p><a class="button" href="/map/">Open the data map</a></p>
</div>
</section>
</div>
<section class="band traditions-band" aria-labelledby="trad-h">
<div class="in">
  <h2 id="trad-h" class="band-label">Two traditions, two communities</h2>
  <div class="traditions">
    <article class="tradition" aria-labelledby="t1">
      <div class="trad-native" data-render="names-for" data-name="Kushan Gaan">${nameFor('Kushan Gaan')}</div>
      <h3 class="trad-name" id="t1">Kushan Gaan</h3>
      <p class="trad-community">Koch-Rajbongshi community · Goalpara and Dhubri, lower Assam</p>
      <p>A folk drama of the Koch-Rajbongshi people of western Assam, in which the Ramayana is sung, danced and acted. The lead singer, the Mul, plays the bena, a small bowed instrument with a single string, and leads the story; a comic assistant, the Dowari, answers back; the Pails sing the chorus; drummers keep time on the khol.</p>
      <p class="trad-src">Sources: ${src('https://en.wikipedia.org/wiki/Kushan_dance')}; ${src('https://arghadeepbarua.blogspot.com/2015/05/different-styles-of-folk-drama-of.html')}</p>
    </article>
    <article class="tradition" aria-labelledby="t2">
      <div class="trad-native" data-render="names-for" data-name="Oi Nitom">${nameFor('Oi Nitom')}</div>
      <h3 class="trad-name" id="t2">Oi Nitom</h3>
      <p class="trad-community">Mising community · Dhemaji, Lakhimpur, Majuli, along the Brahmaputra</p>
      <p>The Mising people sing love songs, laments and lullabies; best known are the love songs, Oi Nitom. Young people sing them as they work in the fields, and dance to them at Ali-Aye-Ligang, the festival that opens the sowing of Ahu paddy each February.</p>
      <p class="trad-src">Sources: ${src('https://en.wikipedia.org/wiki/Mising_people')}; ${src('https://en.wikipedia.org/wiki/Oi_Nitom')}; ${src('https://en.wikipedia.org/wiki/Ali_A:y%C3%A9_L%C3%ADgang')}</p>
    </article>
  </div>
  <p class="note">The pictures are inspired by the film's own: light, line, land and water. Nothing here is a community's own mark. Names and spellings are still to be checked with the communities (<a href="${blob('film/pronunciation.md')}">the names to check</a>).</p>
</div>
</section>
<section class="band cards-band" aria-labelledby="more-h">
<div class="in">
  <h2 id="more-h" class="band-label">More</h2>
  <ul class="cards">
    <li class="card"><h3><a href="/making/">How it was made</a></h3><p>A second short film and the real data behind the first: seven agents in their lanes, three repositories, three versions in one afternoon, and nothing published without the owner's yes.</p></li>
    <li class="card card--event"><h3><a href="/event/">The event</a></h3><p>The Seven Sisters Conservatoire plans a second International Music Workshop for young musicians from across the North East.</p>${whenPair('Planned: 31 May to 5 June 2027.')}<p class="muted-s">Venue: Guwahati or the Bodoland Territorial Region (BTC area), decision at the end of February 2027.</p></li>
    <li class="card"><h3><a href="/languages/">Languages and data map</a></h3><p>The languages of the two communities, names in their own script with their sources, and a map of how everything connects.</p><p class="card-links"><a href="/languages/">Languages</a> · <a href="/map/">Data map</a> · <a href="/sources/">Sources</a></p></li>
  </ul>
</div>
</section>
${CORRECTIONS}
</main>`,
});
write('site/index.html', home);

// ---------- Every version (/video/): its <main> opens with the mark line that tools/join_page.py expects ----------
const frames = [['01-thumb-1', 'The cover: one amber string over a river of fields, with the title One string, many fields'], ['02-cover-2', 'The cover with its caption'], ['03-night-2', 'Kushan Gaan: a ring of lamps in a night field'], ['04-string-3', 'The bena: a single bowed string of amber light'], ['05-troupe-3', 'The troupe as lights: the Dowari, the Pails and the khol'], ['06-river-2', 'The Mising community along the Brahmaputra, songs as threads of light'], ['07-sowing-3', 'Ali-Aye-Ligang: a line of lights sowing Ahu paddy'], ['08-workshop-3', 'Seven lights gather at Guwahati: the 2027 workshop, subject to suitable sponsorship'], ['09-involved-2', 'The get-involved address'], ['10-credits-3', 'Credits: the communities, the sources, and that it is a draft']];
const videoPage = shell({
  id: 'video', path: '/video/', title: 'Every version', scripts: ['/assets/app.js', '/player/player2.js'],
  desc: 'Every version of One string, many fields: the v0.5 drafts in vertical and landscape (names voiced as the requester checked them), the earlier v0.3 and v0.1, frames, transcript and releases.',
  body: `${mainOpen()}
<div class="mark">From the cell</div>
<h1>The films, version by version</h1>
<p class="lede">Each approved version becomes a GitHub Release of this repository, with the video attached; videos are never committed to git. Until then, the drafts in review play here.</p>
<h2 id="live">Live: ${LIVE}, played in your browser</h2>
<p>The film as it stands in <a href="${blob(`film/${LIVE}/scenes.json`)}">film/${LIVE}/scenes.json</a>, drawn on your device by the Studio's player as you watch: every change to the words, the voice or the timing plays here as soon as it is pushed. The voice is made by AI (${esc(live.voice.provider)}, ${esc(live.voice.model)}); no music. A draft, not approved.</p>
<section class="player" data-player data-src="live/scenes.json" tabindex="0" aria-label="Player: ${esc(live.title)}, ${LIVE}, ${mmss(liveLen)}">
<div class="stage"><canvas width="${live.format.w}" height="${live.format.h}" role="img" aria-label="An animation of ${live.scenes.length} scenes. Everything it shows and says is in the transcript below."></canvas></div>
<p class="cap" data-role="caption" aria-hidden="true"></p>
<div class="bar" role="group" aria-label="Player controls">
<button type="button" class="primary" data-act="play" aria-pressed="false">Play</button>
<button type="button" data-act="prev">Previous scene</button>
<button type="button" data-act="next">Next scene</button>
<label class="vh" for="seek">Position in the film</label><input id="seek" type="range" min="0" max="${liveLen.toFixed(1)}" step="0.1" value="0" data-role="seek">
<output data-role="time" for="seek">0:00 / ${mmss(liveLen)}</output>
<button type="button" data-act="format">Landscape 16:9</button>
<button type="button" data-act="full">Full screen</button>
</div>
<p data-role="status" role="status"></p>
<div class="script" data-role="script" hidden></div>
<div data-role="out"></div>
</section>
<h2 id="v05">In review: v0.5, not yet approved</h2>
<p class="note">The names are voiced as the requester checked them (film/pronunciation.md), by an AI voice through OpenRouter. No one has yet checked this take by ear: the requester or his adviser should listen for Mising, Ramayana, Pails, Brahmaputra, Guwahati and Assam before the film is shown more widely.</p>
<p>About 83 seconds, every frame drawn in code, the voice made by AI, no music. Signed off by the cell (c.maestro, design.c) and waiting for Dinis Cruz. The captions are also burned into the picture.</p>
<div class="films films--page">
  <figure class="film film--v"><div class="film-frame">${video({ base: '', f: V, w: 540, h: 960, label: 'One string, many fields, vertical draft v0.5', cls: 'film-video' })}</div>${filmMeta({ title: 'Vertical, v0.5', kind: '540 by 960, 1.9 MB', len: fmtLen(V.len), transcript: '#transcript' })}</figure>
  <figure class="film film--h"><div class="film-frame">${hasH ? video({ base: '', f: H, w: 960, h: 540, label: 'One string, many fields, landscape draft v0.5', cls: 'film-video' }) : soon({ base: '', path: `${H.dir}/${H.file.replace('.mp4', '')}`, w: 960, h: 540, label: 'One string, many fields, landscape draft v0.5', cls: 'film-video', text: 'The landscape cut of v0.5 is coming soon.' })}</div>${filmMeta({ title: 'Landscape, v0.5', kind: '960 by 540, 1.8 MB', len: fmtLen(H.len), transcript: '#transcript' })}</figure>
</div>
<h2 id="frames">One frame per scene</h2>
<p>Frames of v0.3 (v0.4 changed the workshop scene; v0.5 the voice):</p>
<ul class="frames">${frames.map(([f, alt]) => `<li><img src="v0.3/${f}.jpg" width="240" height="427" alt="${esc(alt)}" loading="lazy"></li>`).join('')}</ul>
<h2 id="transcript">Transcript of v0.5</h2>
<p>The voice is made by AI. Phonetic spellings for the voice are never shown; the names are still to be checked (<a href="${blob('film/pronunciation.md')}">film/pronunciation.md</a>).</p>
<div data-render="transcript-film">${R.renderTranscript(film.scenes)}</div>
<h2 id="earlier">Earlier drafts</h2>
<p><a href="v0.1/one-string-many-fields-v0.1-draft.mp4">v0.1</a>, about 81 seconds, the first build. Its reviews: <a href="${blob('film/v0.1/reviews/critic.md')}">the critic</a> and <a href="${blob('film/v0.1/reviews/viewers.md')}">the synthetic viewers</a>. The script, sources and scenes: <a href="${REPO}/tree/dev/film">film/</a>. To join with your agents: <a href="/join/">Join the cell</a>.</p>
<h2 id="approved">Approved versions</h2>
<p>No version approved yet. Releases: <a href="${REPO}/releases">github.com/SovereignWebsite/AgileCell__Video__SSC-Folk-Heritage/releases</a>.</p>
${CORRECTIONS}
</main>`,
});
write('site/video/index.html', videoPage);
// ---------- drafts (/drafts/<film>/): a film's work in progress, played live, for its team, the requester and Dinis to watch.
// Not linked from the main navigation. Add a line to DRAFTS to give a film's version a draft page.
const DRAFTS = [['film3', 'v0.4', 'film3-v0.4'], ['film3', 'v0.1', 'film3'], ['blocks/film3-v0.2-proposal', 'v0.2', 'film3-blocks'], ['film3', 'v0.2', 'film3-v0.2'], ['film3', 'v0.3', 'film3-v0.3'], ['film4', 'v0.1', 'film4-v0.1'], ['film4/elevator', 'v0.1', 'film4-elevator-v0.1'], ['film4', 'v0.2', 'film4-v0.2'], ['film4/elevator', 'v0.2', 'film4-elevator-v0.2'], ['film6', 'v0.1', 'film6-v0.1'], ['film5', 'v0.1', 'film5-v0.1']];
rmSync('site/drafts', { recursive: true, force: true });
for (const [dir, ver, slug] of DRAFTS) {
  const D = J(`${dir}/${ver}/scenes.json`), len = D.scenes.reduce((a, x) => a + x.seconds, 0);
  for (const x of D.scenes) if (x.audio) cpSync(`${dir}/${ver}/${x.audio}`, `site/drafts/${slug}/${x.audio}`);
  write(`site/drafts/${slug}/scenes.json`, JSON.stringify(D, null, 1) + '\n');
  write(`site/drafts/${slug}/index.html`, shell({
    id: 'drafts', path: `/drafts/${slug}/`, title: `${D.title}, draft ${ver}`, scripts: ['/player/player2.js'],
    desc: `A draft of ${D.title} (${ver}), played live in the browser: not approved, nothing published.`,
    body: `${mainOpen()}
<div class="mark">Draft, not approved</div>
<h1>${esc(D.title)}: ${esc(ver)}</h1>
<p class="lede">Work in progress by the requester's team, played live from <a href="${blob(`${dir}/${ver}/scenes.json`)}">${dir}/${ver}/scenes.json</a>. The voice is made by AI; some names are still to be checked. Nothing here is approved or published.</p>
<section class="player" data-player data-src="scenes.json" tabindex="0" aria-label="Player: ${esc(D.title)}, ${esc(ver)}, ${mmss(len)}">
<div class="stage"><canvas width="${D.format.w}" height="${D.format.h}" role="img" aria-label="An animation of ${D.scenes.length} scenes. Everything it says is in the transcript below."></canvas></div>
<p class="cap" data-role="caption" aria-hidden="true"></p>
<div class="bar" role="group" aria-label="Player controls">
<button type="button" class="primary" data-act="play" aria-pressed="false">Play</button>
<button type="button" data-act="prev">Previous scene</button>
<button type="button" data-act="next">Next scene</button>
<label class="vh" for="seek">Position in the film</label><input id="seek" type="range" min="0" max="${len.toFixed(1)}" step="0.1" value="0" data-role="seek">
<output data-role="time" for="seek">0:00 / ${mmss(len)}</output>
<button type="button" data-act="format">Landscape 16:9</button>
<button type="button" data-act="full">Full screen</button>
</div>
<p data-role="status" role="status"></p>
<div class="script" data-role="script" hidden></div>
<div data-role="out"></div>
</section>
<h2 id="transcript">Transcript</h2>
<ol>${D.scenes.filter((x) => x.narration).map((x) => `<li>${esc(x.narration)}</li>`).join('')}</ol>
</main>`,
  }));
}

// ---------- blocks (/blocks/): account A's proposals for the requester's team, kept apart from the main pages ----------
// Source: blocks/ (scene blocks in blocks/scenes/<id>/scene.js, the lab harness in blocks/lab/). The player and the lab
// import scenes from /lab/<id>/scene.js, so the scene blocks are copied there beside film/scenes; the page lives at /blocks/
// and is linked from nowhere in the main navigation: the requester's agents choose what to bring into the films and pages.
cpSync('blocks/scenes', 'site/lab', { recursive: true });
cpSync('blocks/lab/harness.js', 'site/lab/harness.js');
// the graph explorer (a web block): an animated, story-led proposal for the data map, at /blocks/graph/
mkdirSync('site/blocks/graph', { recursive: true });
cpSync('blocks/web/graph-explorer/demo.html', 'site/blocks/graph/index.html');
for (const f of ['explorer.js', 'explorer.css']) cpSync(`blocks/web/graph-explorer/${f}`, `site/blocks/graph/${f}`);
const labList = [...J('blocks/scenes/scenes.json').scenes, ...J('blocks/lab/film-scenes.json').scenes];
write('site/lab/scenes.json', JSON.stringify({ about: 'Built by tools/site_build.mjs from blocks/scenes/scenes.json and blocks/lab/film-scenes.json.', scenes: labList }, null, 1) + '\n');
write('site/blocks/index.html', shell({
  id: 'blocks', path: '/blocks/', title: 'Blocks', scripts: ['/lab/harness.js'],
  desc: 'Ideas and reusable pieces for the films and the site: scene blocks drawn in code from the cell\'s data, for the film team to take, change or leave.',
  body: `${mainOpen()}
<div class="mark">Blocks: ideas for the film team</div>
<h1>Blocks</h1>
<p class="lede">Reusable pieces, proposed by account A for the requester's team to take, change or leave. Each scene block draws one moment of a film from data, the same frame for the same time, and any film in this cell can use it by naming it in its scenes.json. Nothing here is part of a film until the film team brings it in. Code: <a href="${REPO}/tree/dev/blocks">blocks/</a>.</p>
<h2 id="web">Web blocks</h2>
<ul><li><a href="/blocks/graph/">Graph explorer</a>: the data map with guided stories (Kushan Gaan, Oi Nitom, what links them, the 2027 workshop), focus, lenses, filters, search and a full text version.</li></ul>
<h2 id="scenes">Scene blocks</h2>
<section class="player" data-lab aria-label="Scene lab">
<h2 data-role="title">Loading a scene</h2>
<p data-role="beat"></p>
<div class="stage"><canvas width="1280" height="720" role="img" aria-label="One animated scene. What it shows is described in the line above."></canvas></div>
<div class="bar" role="group" aria-label="Scene controls">
<button type="button" class="primary" data-act="play">Play</button>
<label class="vh" for="lab-seek">Position in the scene</label><input id="lab-seek" type="range" min="0" max="10" step="0.05" value="0" data-role="seek">
<output data-role="time" for="lab-seek">0.0 s</output>
</div>
<p data-role="status" role="status"></p>
<h3>Its sources</h3>
<ul data-role="sources"></ul>
<h3 id="list">Every scene</h3>
<p>Add <code>&amp;portrait=1</code> to the address for the vertical frame.</p>
<ul data-role="list">${labList.map((s) => `<li><a href="?scene=${esc(s.id)}">${esc(s.title)}</a> ${esc(s.beat)}</li>`).join('')}</ul>
</section>
</main>`,
}));
// the catalogue the blocks page reads (blocks/site/ is the page itself, by the designer; it replaces the plain page
// above when present): every scene block, web block and draft, with when it last changed, from git
const lastChange = (p) => { try { return execFileSync('git', ['log', '-1', '--format=%cI%x1f%h%x1f%an%x1f%s', '--', p], { encoding: 'utf8' }).trim().split('\x1f'); } catch { return []; } };
const withGit = (o, p) => { const [date, commit, author, subject] = lastChange(p); return { ...o, path: p, changed: date || null, commit: commit || null, author: author || null, change: subject || null }; };
const catalogue = {
  about: 'Built by tools/site_build.mjs: the blocks (account A\'s proposals) and the films\' drafts, for the /blocks/ page.',
  scene_blocks: J('blocks/scenes/scenes.json').scenes.map((x) => withGit(x, `blocks/scenes/${x.id}`)),
  film_scenes: J('blocks/lab/film-scenes.json').scenes.map((x) => withGit(x, `film/scenes/${x.id}`)),
  web_blocks: [withGit({ id: 'graph-explorer', title: 'Graph explorer', url: '/blocks/graph/', beat: 'The data map with guided stories, focus, lenses, filters, search and a text version.' }, 'blocks/web/graph-explorer')],
  drafts: DRAFTS.map(([dir, ver, slug]) => { const D = J(`${dir}/${ver}/scenes.json`); return withGit({ id: slug, title: D.title, version: ver, url: `/drafts/${slug}/`, seconds: Math.round(D.scenes.reduce((a, x) => a + x.seconds, 0) * 10) / 10, components: [...new Set(D.scenes.map((x) => x.component).filter(Boolean))], voiced: D.scenes.some((x) => x.audio) }, `${dir}/${ver}`); }),
  teams: J('cell.json').members.filter((m) => m.status !== 'ended').map((m) => ({ role: m.role, who: m.who })),
};
write('site/blocks/catalogue.json', JSON.stringify(catalogue, null, 1) + '\n');

// ---------- drafts index (/drafts/): every draft page in one list, for the requester's review; not in the main navigation ----------
{
  const groups = new Map();
  for (const [i, [dir, ver, slug]] of DRAFTS.entries()) {
    const D = J(`${dir}/${ver}/scenes.json`), c = catalogue.drafts[i], v = D.voice || {};
    const voiced = D.scenes.some((x) => x.audio);
    const raw = String(v.voice || v.model || 'AI voice'); const name = /^Mondweep/.test(raw) ? 'Mondweep Chakravorty\'s voice' : raw.split(' (')[0];
    const sound = voiced ? `Voiced: ${name}` : 'Silent: not voiced yet';
    const film = dir.startsWith('blocks/') ? `${D.title} (scene blocks proposal)` : D.title;
    if (!groups.has(film)) groups.set(film, { film, dir, rows: [] });
    groups.get(film).rows.push({ ver, slug, len: c.seconds, sound, changed: c.changed ? new Date(c.changed).toISOString().slice(0, 16).replace('T', ' ') + ' UTC' : '', commit: c.commit });
  }
  const num = (v) => v.replace(/^v/, '').split('.').map(Number);
  const cmp = (a, b) => { const x = num(a.ver), y = num(b.ver); return (y[0] - x[0]) || (y[1] - x[1]); };
  const order = (g) => { const m = g.dir.match(/^film(\d+)/); return m ? Number(m[1]) + (g.dir.includes('/') ? 0.5 : 0) : 99; };
  const list = [...groups.values()].sort((a, b) => order(a) - order(b));
  const section = (g) => `<h2 id="${esc(g.dir.replace(/\W+/g, '-'))}">${esc(g.film)}</h2>
<table>
<thead><tr><th scope="col">Version</th><th scope="col">Length</th><th scope="col">Sound</th><th scope="col">Last changed</th></tr></thead>
<tbody>${g.rows.sort(cmp).map((r, k) => `<tr><td><a href="/drafts/${esc(r.slug)}/">${esc(r.ver)}</a>${k === 0 ? ' (latest)' : ''}</td><td>${mmss(r.len)}</td><td>${esc(r.sound)}</td><td>${esc(r.changed)}</td></tr>`).join('')}</tbody>
</table>`;
  write('site/drafts/index.html', shell({
    id: 'drafts', path: '/drafts/', title: 'All draft films',
    desc: 'Every draft film for the Seven Sisters Conservatoire, newest version first, each playable in the browser: not approved, nothing published.',
    body: `${mainOpen()}
<div class="mark">Drafts, not approved</div>
<h1>All draft films</h1>
<p class="lede">Every draft made for the Seven Sisters Conservatoire, grouped by film, newest version first. Each plays live in the browser. Nothing here is approved or published; approved films become releases on the <a href="/video/">video page</a>. This list is rebuilt with the site, so a new draft appears here as soon as it has a draft page.</p>
${list.map(section).join('\n')}
</main>`,
  }));
}
if (existsSync('blocks/site/index.html')) cpSync('blocks/site', 'site/blocks', { recursive: true });
if (existsSync('blocks/feedback')) cpSync('blocks/feedback', 'site/blocks/feedback', { recursive: true });



// ---------- How it was made ----------
const makingPage = shell({
  id: 'making', path: '/making/', title: 'How it was made', scripts: ['/assets/app.js'],
  desc: 'How one film was made: seven agents in their lanes, three repositories, three versions in one afternoon, the voice pipeline and both commit timelines, from the project\'s real data.',
  body: `${mainOpen()}
<section class="band hero hero--small" aria-labelledby="h1">
<div class="in">
  <p class="eyebrow">The making-of</p>
  <h1 id="h1">How one film was made</h1>
  <p class="lede">A film like this is made by a small team of agents in their lanes, with one person thinking across it, every step a file, and nothing published without the owner's yes.</p>
</div>
</section>
<section class="band films-band" aria-labelledby="mk-film">
<div class="in">
  <h2 id="mk-film" class="band-label">The films</h2>
  <div class="films">
    <figure class="film film--v">
      <div class="film-frame">${video({ base: '/video/', f: { dir: 'making-of', file: 'how-one-film-was-made-v0.2.mp4', poster: 'poster.jpg' }, w: 540, h: 960, label: 'How one film was made, vertical v0.2', cls: 'film-video' })}</div>
      ${filmMeta({ title: 'How one film was made', kind: 'Vertical, v0.2', len: '1 min 44 s', transcript: '#transcript' })}
    </figure>
    <figure class="film film--h">
      <div class="film-frame">${video({ base: '/video/', f: { dir: 'making-of', file: 'how-one-film-was-made-v0.2-horizontal.mp4', poster: 'poster-horizontal.jpg' }, w: 960, h: 540, label: 'How one film was made, landscape v0.2', cls: 'film-video' })}</div>
      ${filmMeta({ title: 'How one film was made', kind: 'Landscape, v0.2', len: '1 min 44 s', transcript: '#transcript' })}
    </figure>
  </div>
</div>
</section>
<section class="band" aria-labelledby="mk-flow">
<div class="in in--text">
  <h2 id="mk-flow">The workflow, step by step</h2>
  <p>From the project's real data (<a href="${blob('film2/data.js')}">film2/data.js</a>). Every figure links to the file or commit it comes from. People outside the team are not named: the person who asked is "the requester".</p>
  <div data-render="making">${R.renderMaking(making)}</div>
  <h2 id="transcript">Transcript of the making-of</h2>
  <div data-render="transcript-making">${R.renderTranscript(making.transcript)}</div>
</div>
</section>
${CORRECTIONS}
</main>`,
});
write('site/making/index.html', makingPage);

// ---------- The event ----------
const eventPage = shell({
  id: 'event', path: '/event/', title: 'The event', scripts: ['/assets/app.js'],
  desc: 'The Seven Sisters International Music Workshop, planned for 31 May to 5 June 2027, subject to suitable sponsorship: what it is, in the conservatoire\'s words, and where to get involved.',
  body: `${mainOpen()}
<section class="band hero hero--event" aria-labelledby="h1">
<div class="in">
  <p class="eyebrow">The event · planned</p>
  <h1 id="h1">Seven Sisters International Music Workshop 2027</h1>
  <div class="event-when">
    ${whenPair('Planned: Monday 31 May to Saturday 5 June 2027.')}
    <p class="event-where">Venue: Guwahati or the Bodoland Territorial Region (BTC area), to be decided at the end of February 2027, says the conservatoire's preparations page (read 29 November 2026).</p>
  </div>
  <p><a class="button" href="https://sevensistersconservatoire.org/get-involved/">Get involved on the conservatoire's page</a></p>
  <p class="not-theirs">This site is not the conservatoire's and does not speak for it. It quotes the conservatoire's own pages, with the date they were read.</p>
</div>
</section>
<section class="band" aria-label="The conservatoire's words">
<div class="in in--text" data-render="event">
${R.renderEvent(event)}
</div>
</section>
${CORRECTIONS}
</main>`,
});
write('site/event/index.html', eventPage);

// ---------- Languages ----------
const langPage = shell({
  id: 'languages', path: '/languages/', title: 'Languages', scripts: ['/assets/app.js'],
  desc: 'The languages of the Koch-Rajbongshi and Mising communities, their scripts as sourced, and names in their own script, each to be checked by a speaker.',
  body: `${mainOpen()}
<section class="band hero hero--small" aria-labelledby="h1">
<div class="in">
  <p class="eyebrow">Languages</p>
  <h1 id="h1">Languages and names in their own script</h1>
  <p class="lede">Only what a source gives: every native-script form is copied from the page cited beside it and carries the mark <span class="check">to be checked by a speaker</span>.</p>
</div>
</section>
<section class="band" aria-label="Languages, scripts and names">
<div class="in" data-render="languages">
${R.renderLanguages(languages)}
</div>
</section>
${CORRECTIONS}
</main>`,
});
write('site/languages/index.html', langPage);

// ---------- Data map ----------
const mapPage = shell({
  id: 'map', path: '/map/', title: 'Data map', scripts: ['/assets/app.js'],
  desc: 'A data map of the traditions, communities, languages, places and organisations behind the film: every connection with its source, and a full text version.',
  body: `${mainOpen()}
<section class="band hero hero--small" aria-labelledby="h1">
<div class="in">
  <p class="eyebrow">Data map</p>
  <h1 id="h1">How it all connects</h1>
  <p class="lede">A diagram, not a map of borders. Choose a point to see its connections and their sources; the full text version below holds the same data.</p>
</div>
</section>
<section class="band map-band" aria-labelledby="map-h">
<div class="in in--wide">
  <h2 id="map-h" class="visually-hidden">The diagram</h2>
  <div class="map-layout">
    <div class="map-wrap">
      <button type="button" class="button button--quiet map-show" data-map-show aria-expanded="false" aria-controls="map-body" hidden>Show the diagram</button>
      <div id="map-body" class="map-body">
      <div class="map-tools" data-map-tools hidden>
        <label class="toggle"><input type="checkbox" data-show-sources> Show the sources as points</label>
        <button type="button" class="button button--quiet" data-map-reset>Clear the choice</button>
      </div>
      <div class="map-canvas" data-map><p class="mini-fallback">The diagram needs JavaScript; the full text version below holds the same data.</p></div>
      ${R.renderLegend()}
      </div>
    </div>
    <div class="map-panel" role="region" aria-label="Chosen point">
      <div data-map-panel aria-live="polite">
        <p class="panel-empty">Choose a point on the diagram, or use Tab to move between points and Enter to choose one.</p>
      </div>
    </div>
  </div>
</div>
</section>
<section class="band" aria-labelledby="list-h">
<div class="in">
  <h2 id="list-h">The full text version</h2>
  <div data-render="graph-list">${R.renderGraphList(graph)}</div>
</div>
</section>
${CORRECTIONS}
</main>`,
});
write('site/map/index.html', mapPage);

// ---------- Sources ----------
const srcPage = shell({
  id: 'sources', path: '/sources/', title: 'Sources', scripts: ['/assets/app.js'],
  desc: 'Every source behind the film and this site, with the date it was read, grouped by page.',
  body: `${mainOpen()}
<section class="band hero hero--small" aria-labelledby="h1">
<div class="in">
  <p class="eyebrow">Sources</p>
  <h1 id="h1">Every source, with its read date</h1>
  <p class="lede">Grouped by the page that uses it. Wikipedia and one blog carry most of the facts about the traditions; there is no community voice here yet, and corrections from the communities are welcome.</p>
</div>
</section>
<section class="band" aria-label="Sources by page">
<div class="in in--text" data-render="sources">
${R.renderSources({ sources, film, making, event, languages, graph })}
</div>
</section>
${CORRECTIONS}
</main>`,
});
write('site/sources/index.html', srcPage);

// ---------- Board: a new shell around board.py's lists (kept between "<h1>Board</h1>\n" and "<footer>") ----------
const oldBoard = existsSync('site/board/index.html') ? readFileSync('site/board/index.html', 'utf8') : '';
const m = oldBoard.match(/<h1>Board<\/h1>\n([\s\S]*?)<footer>/);
const boardPage = shell({
  id: 'board', path: '/board/', title: 'Board',
  desc: "The cell's board: what is to do, doing, in review, waiting on the owner and done, made from board.json.",
  body: `${mainOpen()}
<div class="board">
<h1>Board</h1>
${m ? m[1] : '<p>Run tools/board.py.</p>\n'}${CORRECTIONS}
</div>
</main>`,
});
write('site/board/index.html', boardPage);

// ---------- the generators of the board and join pages ----------
for (const t of ['tools/board.py', 'tools/join_page.py']) console.log(execFileSync('python3', [t], { encoding: 'utf8' }).trim());
console.log(`pages written; graph ${g.nodes.length} nodes, ${g.edges.length} edges; landscape ${hasH ? 'present' : 'coming soon'}`);

// The /blocks/ page: account A's workbench of proposals for the film team. Reads /blocks/catalogue.json (built by
// tools/site_build.mjs from git), shows what is new, and a card per block and draft with a real poster frame drawn on
// demand from the block's own code (/lab/<id>/scene.js) and an inline player (one at a time). Feedback is mounted
// from /blocks/feedback/feedback.js when that module provides mountFeedback/mountPanel; otherwise a plain GitHub link.
// /blocks/?scene=<id> keeps the old scene lab (tools/shoot.js uses it). No cookies, no tracking, no other hosts.
const REPO = 'https://github.com/SovereignWebsite/AgileCell__Video__SSC-Folk-Heritage';
const THREE_URL = '/player/vendor/three-0.187.0/three.module.min.js';
const q = new URLSearchParams(location.search);
const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
const DAY = 864e5;

const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k);
  return e;
};

// ---------- helpers ----------
function ago(iso, now) {
  if (!iso) return 'date unknown';
  const d = now - new Date(iso).getTime(), m = Math.round(d / 6e4), h = Math.round(d / 36e5), days = Math.floor(d / DAY);
  if (m < 2) return 'just now';
  if (m < 60) return `${m} minutes ago`;
  if (h < 24) return h === 1 ? 'an hour ago' : `${h} hours ago`;
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days} days ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}
const full = (iso) => iso ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC' : '';
const timeEl = (iso, now) => el('time', { datetime: iso || '', title: full(iso), text: ago(iso, now) });
const isNew = (iso, now) => iso && now - new Date(iso).getTime() < DAY;
const len = (s) => { s = Math.round(s); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`; };
const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const issueUrl = (subject, title) => `${REPO}/issues/new?title=${encodeURIComponent(`Feedback on ${subject}: ${title}`)}&body=${encodeURIComponent(`For: (your film team, or account A and Dinis)\n\nAbout: ${subject} (${location.origin}/blocks/#${subject.replace(':', '-')})\n\n`)}`;

// The beats a block's description gives, from its "(0 to 6 s)" marks.
function beats(text) {
  const out = []; let last = 0;
  for (const m of (text || '').matchAll(/\((\d+(?:\.\d+)?) to (\d+(?:\.\d+)?) s\)/g)) {
    let label = text.slice(last, m.index).replace(/^[\s;,.]+|[\s;,:]+$/g, '').replace(/^(then|and)\s+/i, '');
    label = label.charAt(0).toUpperCase() + label.slice(1);
    out.push({ from: +m[1], to: +m[2], label }); last = m.index + m[0].length;
  }
  return out;
}

// A good still: late in the first beat, once it has built up (the middle of a first beat is often still empty).
const stillOf = (b) => b[0].from + (b[0].to - b[0].from) * 0.85;

// ---------- scene modules, posters and contexts ----------
const mods = new Map();
const loadMod = (id) => { if (!mods.has(id)) mods.set(id, import(`/lab/${id}/scene.js`)); return mods.get(id); };
let threeP; const loadThree = () => (threeP ||= import(THREE_URL));
function loseContext(c) { try { (c.getContext('webgl2') || c.getContext('webgl'))?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { /* already gone */ } }

const posters = new Map(); // id -> Promise<HTMLCanvasElement 640x360>
let queue = Promise.resolve();
function poster(id) {
  if (posters.has(id)) return posters.get(id);
  const p = (queue = queue.then(async () => {
    const [mod, THREE] = await Promise.all([loadMod(id), loadThree()]);
    const gl = el('canvas', { width: 1280, height: 720 });
    let scene;
    try {
      scene = await mod.create({ canvas: gl, THREE, reduced: true });
      const b = beats(mod.meta.beat), t = b.length ? stillOf(b) : mod.meta.seconds * 0.4;
      scene.render(t, 1280, 720); scene.render(t, 1280, 720);
      const out = el('canvas', { width: 640, height: 360 });
      out.getContext('2d').drawImage(gl, 0, 0, 640, 360);
      return out;
    } finally { try { scene?.dispose(); } catch { /* ignore */ } loseContext(gl); }
  }));
  queue = p.catch(() => {});
  posters.set(id, p);
  return p;
}

// ---------- the inline player (one at a time) ----------
let current = null;
function stopCurrent() { if (current) { const c = current; current = null; c.stop(); } }

async function playIn(card, item, kind) {
  stopCurrent();
  const id = item.id, media = card.querySelector('.bk-media'), panel = card.querySelector('.bk-player');
  const status = card.querySelector('[data-role=pstatus]');
  card.classList.add('is-playing');
  panel.hidden = false; panel.textContent = '';
  status.textContent = `Starting ${item.title}.`;
  let portrait = false, scene = null, canvas = null, t = 0, playing = false, t0 = 0, raf = 0, stopped = false;
  const stage = el('div', { class: 'bk-stage' });
  const ctl = {
    stop() {
      stopped = true; playing = false; cancelAnimationFrame(raf);
      if (scene) { try { scene.dispose(); } catch { /* ignore */ } } if (canvas) loseContext(canvas);
      stage.remove(); panel.hidden = true; panel.textContent = ''; card.classList.remove('is-playing');
      const pb = card.querySelector('[data-act=play]'); if (pb) { pb.setAttribute('aria-expanded', 'false'); pb.hidden = false; }
      status.textContent = `Stopped ${item.title}.`;
    },
  };
  current = ctl;
  let mod, THREE;
  try { [mod, THREE] = await Promise.all([loadMod(id), loadThree()]); } catch (e) { status.textContent = `This block could not start: ${e.message}`; return; }
  if (stopped) return;
  const d = mod.meta.seconds, reduced = reducedMQ.matches;
  const playBtn = el('button', { type: 'button', class: 'button', 'aria-pressed': 'false', text: 'Pause' });
  const seekId = `seek-${id}`;
  const seek = el('input', { id: seekId, type: 'range', min: '0', max: String(d), step: '0.1', value: '0' });
  const out = el('output', { for: seekId, class: 'mono', text: `0:00 / ${clock(d)}` });
  const fmt = el('button', { type: 'button', class: 'button button--quiet', 'aria-pressed': 'false', text: 'Portrait 9:16' });
  const close = el('button', { type: 'button', class: 'button button--quiet', text: 'Stop' });
  const bar = el('div', { class: 'bk-bar', role: 'group', 'aria-label': `Player controls: ${item.title}` },
    playBtn, el('label', { class: 'visually-hidden', for: seekId, text: `Position in ${item.title}` }), seek, out, fmt, close);
  const bs = beats(mod.meta.beat);
  const beatList = bs.length ? el('ol', { class: 'bk-beats' }, bs.map((b) => el('li', {},
    el('button', { type: 'button', class: 'bk-beat', 'data-from': b.from },
      el('span', { class: 'mono bk-beat-t', text: `${b.from} to ${b.to} s` }), ' ', el('span', { text: b.label }))))) : null;
  const srcs = (mod.meta.sources || []);
  const srcList = el('details', { class: 'bk-srcs' }, el('summary', { text: `Sources (${srcs.length})` }),
    el('ul', {}, srcs.map((s) => el('li', {}, s.claim ? `${s.claim}: ` : '', el('a', { href: s.url, text: s.title || s.url }), s.publisher ? ` (${s.publisher})` : ''))));
  panel.append(bar, beatList ? el('h4', { class: 'bk-mini-h', text: 'Its beats (choose one to jump there)' }) : '', beatList || '', srcList,
    '');
  media.append(stage);

  const draw = () => {
    if (!scene) return;
    scene.render(t, canvas.width, canvas.height); seek.value = t;
    out.textContent = `${clock(t)} / ${clock(d)}`;
    if (beatList) beatList.querySelectorAll('.bk-beat').forEach((b, i) => b.toggleAttribute('aria-current', t >= bs[i].from && t < bs[i].to + (i === bs.length - 1 ? 0.01 : 0)));
  };
  const tick = (now) => { if (!playing) return; t = (now - t0) / 1000; if (t >= d) { t = d; setPlaying(false); playBtn.textContent = 'Play again'; } draw(); if (playing) raf = requestAnimationFrame(tick); };
  function setPlaying(on) {
    playing = on; cancelAnimationFrame(raf);
    playBtn.setAttribute('aria-pressed', String(on)); playBtn.textContent = on ? 'Pause' : 'Play';
    if (on) { if (t >= d) t = 0; t0 = performance.now() - t * 1000; raf = requestAnimationFrame(tick); }
  }
  async function build() {
    if (scene) { try { scene.dispose(); } catch { /* ignore */ } loseContext(canvas); canvas.remove(); }
    canvas = el('canvas', { width: portrait ? 720 : 1280, height: portrait ? 1280 : 720, role: 'img', 'aria-label': `${item.title}, drawn live. ${mod.meta.beat}` });
    stage.classList.toggle('is-portrait', portrait); stage.append(canvas);
    scene = await mod.create({ canvas, THREE, reduced });
    if (stopped) { try { scene.dispose(); } catch { /* ignore */ } loseContext(canvas); return; }
    draw();
  }
  playBtn.addEventListener('click', () => setPlaying(!playing));
  seek.addEventListener('input', () => { t = +seek.value; if (playing) t0 = performance.now() - t * 1000; else draw(); });
  fmt.addEventListener('click', async () => {
    portrait = !portrait; fmt.setAttribute('aria-pressed', String(portrait)); fmt.textContent = portrait ? 'Landscape 16:9' : 'Portrait 9:16';
    const was = playing; setPlaying(false); await build(); if (was) setPlaying(true);
    status.textContent = portrait ? 'Now in portrait, 9:16.' : 'Now in landscape, 16:9.';
  });
  close.addEventListener('click', () => { stopCurrent(); card.querySelector('[data-act=play]')?.focus(); });
  panel.addEventListener('click', (e) => { const b = e.target.closest('.bk-beat'); if (!b) return; t = +b.dataset.from; if (playing) t0 = performance.now() - t * 1000; else draw(); });

  try {
    await build();
    if (stopped) return;
    const pb = card.querySelector('[data-act=play]'); pb.setAttribute('aria-expanded', 'true'); pb.hidden = true;
    if (reduced) { t = bs.length ? stillOf(bs) : d * 0.4; draw(); playBtn.textContent = 'Play'; status.textContent = `${item.title} is ready. Your settings ask for less motion, so it waits for you: press Play or move the slider.`; }
    else { setPlaying(true); status.textContent = `Playing ${item.title}.`; }
    playBtn.focus({ preventScroll: true });
    card.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  } catch (e) {
    status.textContent = `This block could not start: ${e.message}`;
  }
}

// ---------- feedback ----------
let fbMod = null;
async function feedbackModule() {
  try { const m = await import('/blocks/feedback/feedback.js'); if (typeof m.mountFeedback === 'function') return m; } catch { /* not there yet */ }
  return null;
}
function feedbackBox(subject, title) {
  return el('div', { class: 'bk-fb', 'data-feedback': true, 'data-subject': subject },
    el('p', { class: 'bk-fb-soon' }, 'Feedback opens here soon. ', el('a', { href: issueUrl(subject, title), text: 'Comment on GitHub' }), el('span', { class: 'visually-hidden', text: ` about ${title}` }), '.'));
}
function mountAll(cat) {
  if (!fbMod) return;
  for (const box of document.querySelectorAll('[data-feedback]:not([data-mounted])')) {
    const keep = [...box.childNodes];
    const restore = () => { box.textContent = ''; box.append(...keep); delete box.dataset.mounted; };
    box.dataset.mounted = '1'; box.textContent = '';
    try { Promise.resolve(fbMod.mountFeedback(box, { subject: box.dataset.subject, catalogue: cat })).catch(restore); } catch { restore(); }
  }
}

// ---------- the gallery ----------
async function gallery() {
  const now = Date.now();
  let cat;
  try { const r = await fetch('/blocks/catalogue.json', { cache: 'no-cache' }); cat = await r.json(); }
  catch { document.querySelector('[data-news]').replaceChildren(el('li', { text: 'The catalogue could not be read. Please reload the page.' })); return; }

  const drafts = cat.drafts || [], usedIn = (id) => drafts.filter((d) => (d.components || []).includes(id));
  const byDate = (a, b) => (b.changed || '').localeCompare(a.changed || '');
  const sceneItems = (cat.scene_blocks || []).map((x) => ({ ...x, kind: 'scene', label: 'Scene block' }));
  const filmItems = (cat.film_scenes || []).map((x) => ({ ...x, kind: 'film', label: 'Film 1 scene' }));
  const draftItems = drafts.map((x) => ({ ...x, kind: 'draft', label: 'Draft' }));
  const webItems = (cat.web_blocks || []).map((x) => ({ ...x, kind: 'web', label: 'Web block' }));
  const subjectOf = (x) => (x.kind === 'draft' ? `draft:${x.id}` : `block:${x.id}`);
  const anchorOf = (x) => subjectOf(x).replace(':', '-');
  const filmOf = (x) => { const n = (x.id.match(/^film(\d+)/) || [])[1]; return `Film ${n || '?'}${/elevator/.test(x.id) ? ' short cut' : ''} ${x.version}${(x.path || '').startsWith('blocks/') ? ' (account A\'s proposal)' : ''}`; };
  const titleOf = (x) => (x.kind === 'draft' ? `${filmOf(x)}: ${x.title}` : x.title);
  const all = [...sceneItems, ...filmItems, ...draftItems, ...webItems];
  const fresh = all.filter((x) => isNew(x.changed, now)).length;

  // what is here
  document.querySelector('[data-counts]').textContent = `${sceneItems.length} scene blocks you can play, ${filmItems.length} scenes from the first film, ${draftItems.length} film drafts and ${webItems.length} web block${webItems.length === 1 ? '' : 's'}. ${fresh ? `${fresh} changed in the last 24 hours.` : ''}`.trim();
  const built = document.querySelector('[data-built]');
  built.replaceChildren('The latest changes come first, from the cell\'s history; anything changed in the last 24 hours is marked new.', cat.built ? ' This list was made ' : '', cat.built ? timeEl(cat.built, now) : '', cat.built ? '.' : '');
  // what is new: a plain count first, so the badges sit under a summary
  const count = (k, one, many) => { const n = all.filter((x) => x.kind === k && isNew(x.changed, now)).length; return n ? `${n} ${n === 1 ? one : many}` : ''; };
  const parts = [count('scene', 'scene block', 'scene blocks'), count('film', 'first-film scene', 'first-film scenes'), count('draft', 'film draft', 'film drafts'), count('web', 'web block', 'web blocks')].filter(Boolean);
  const sum = document.querySelector('[data-summary]');
  sum.textContent = parts.length ? `In the last 24 hours: ${parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts.at(-1) : parts[0]} changed.` : 'Nothing has changed in the last 24 hours.';
  const news = document.querySelector('[data-news]'); news.textContent = '';
  // one row per change: a single change often touches several blocks at once
  const groups = [];
  for (const x of [...all].sort(byDate)) {
    const key = x.commit || `${x.changed}|${x.change}`, g = groups.find((y) => y.key === key);
    if (g) g.items.push(x); else groups.push({ key, items: [x], changed: x.changed, change: x.change, author: x.author, commit: x.commit });
  }
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  for (const g of groups.slice(0, 8)) {
    const kinds = [...new Set(g.items.map((x) => x.label))];
    const what = kinds.length === 1 && g.items.length > 1 ? plural(g.items.length, g.items[0].label.toLowerCase()) : null;
    news.append(el('li', { class: 'bk-news-item' },
      el('div', { class: 'bk-news-when' }, isNew(g.changed, now) ? el('span', { class: 'bk-new', text: 'New' }) : '', timeEl(g.changed, now)),
      el('div', { class: 'bk-news-what' },
        el('p', { class: 'bk-news-title' }, what ? el('span', { class: 'bk-kind', text: what }) : g.items.length === 1 ? el('span', { class: 'bk-kind', text: g.items[0].label }) : el('span', { class: 'bk-kind', text: `${g.items.length} items` }), ' ',
          ...g.items.flatMap((x, i) => [i ? el('span', { class: 'bk-sep', 'aria-hidden': 'true', text: ' · ' }) : '', el('a', { href: `#${anchorOf(x)}`, text: titleOf(x) })])),
        g.change ? el('p', { class: 'bk-news-change' }, el('span', { class: 'bk-note-k', text: 'Note from the history: ' }), g.change, ' ', el('span', { class: 'bk-by' }, '(by ', g.author || 'unknown', g.commit ? ', ' : '', g.commit ? el('a', { href: `${REPO}/commit/${g.commit}`, text: g.commit, 'aria-label': `change ${g.commit} on GitHub` }) : '', ')')) : '')));
  }

  // cards
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); paint(e.target); }
  }, { rootMargin: '300px 0px' }) : null;
  function paint(cv) {
    const id = cv.dataset.poster, fig = cv.closest('.bk-media');
    poster(id).then((p) => { cv.getContext('2d').drawImage(p, 0, 0); fig.classList.add('is-ready'); })
      .catch(() => { fig.classList.add('is-failed'); fig.querySelector('.bk-media-note').textContent = 'The preview could not be drawn here.'; });
  }
  const posterBox = (id, alt) => {
    const cv = el('canvas', { width: 640, height: 360, 'data-poster': id, role: 'img', 'aria-label': alt });
    if (io) io.observe(cv); else paint(cv);
    return el('div', { class: 'bk-media' }, cv, el('span', { class: 'bk-media-note', 'aria-hidden': 'true', text: 'Drawing the preview' }));
  };
  const head = (x) => el('div', { class: 'bk-card-head' },
    x.kind === 'draft' ? el('p', { class: 'bk-film', text: filmOf(x) }) : '',
    el('h3', { class: 'bk-title', id: `${anchorOf(x)}-t` }, x.kind === 'draft' ? el('span', { class: 'visually-hidden', text: `${filmOf(x)}: ` }) : '', x.title),
    el('p', { class: 'bk-tags' }, isNew(x.changed, now) ? el('span', { class: 'bk-new', text: 'New' }) : '', el('span', { class: 'bk-kind', text: x.label }),
      ' ', el('span', { class: 'muted' }, 'changed ', timeEl(x.changed, now))));
  const chipLinks = (ids, find) => el('ul', { class: 'bk-chips' }, ids.map((i) => { const f = find(i); return el('li', {}, f ? el('a', { href: `#${anchorOf(f)}`, text: f.kind === 'draft' ? filmOf(f) : f.title }) : el('span', { text: i })); }));
  const findBlock = (i) => sceneItems.find((s) => s.id === i) || filmItems.find((s) => s.id === i);
  const findDraft = (i) => draftItems.find((d) => d.id === i);

  function sceneCard(x) {
    const used = usedIn(x.id);
    const li = el('li', { class: 'bk-card', id: anchorOf(x), 'aria-labelledby': `${anchorOf(x)}-t` });
    const play = el('button', { type: 'button', class: 'button', 'data-act': 'play', 'aria-expanded': 'false' }, el('span', { class: 'bk-play-i', 'aria-hidden': 'true' }), 'Play', el('span', { class: 'visually-hidden', text: ` ${x.title}` }));
    play.addEventListener('click', () => playIn(li, x, x.kind));
    const media = posterBox(x.id, `A still from ${x.title}`);
    li.append(media, el('div', { class: 'bk-body' }, head(x),
      el('p', { class: 'bk-beat-text' }, x.beat),
      el('div', { class: 'bk-actions' }, play, el('a', { class: 'bk-link', href: `/blocks/?scene=${encodeURIComponent(x.id)}`, text: 'Open large' }), el('a', { class: 'bk-link', href: `${REPO}/tree/dev/${x.path}`, text: 'Code' })),
      el('p', { class: 'visually-hidden', role: 'status', 'data-role': 'pstatus' }),
      el('div', { class: 'bk-player', hidden: true }),
      el('div', { class: 'bk-used' }, el('h4', { class: 'bk-mini-h', text: 'Used in' }), used.length ? chipLinks(used.map((d) => d.id), findDraft) : el('p', { class: 'muted', text: 'No draft uses it yet.' })),
      feedbackBox(subjectOf(x), x.title)));
    return li;
  }
  function draftCard(x) {
    const li = el('li', { class: 'bk-card bk-card--draft', id: anchorOf(x), 'aria-labelledby': `${anchorOf(x)}-t` });
    const first = (x.components || []).find((i) => findBlock(i));
    const media = first ? posterBox(first, `A still from ${findBlock(first).title}, which ${x.title} uses`) :
      el('div', { class: 'bk-media bk-media--text is-ready' }, el('p', { class: 'bk-media-word', 'aria-hidden': 'true', text: x.title }));
    li.append(media, el('div', { class: 'bk-body' }, head(x),
      el('p', { class: 'bk-facts' }, el('span', { class: 'mono', text: len(x.seconds) }), el('span', { class: x.voiced ? 'bk-voiced' : 'bk-silent', text: x.voiced ? 'Voiced' : 'Silent' })),
      el('div', { class: 'bk-actions' }, el('a', { class: 'button', href: x.url }, 'Watch the draft', el('span', { class: 'visually-hidden', text: `: ${titleOf(x)}` })), el('a', { class: 'bk-link', href: `${REPO}/tree/dev/${x.path}`, text: 'Scene list' })),
      el('div', { class: 'bk-used' }, el('h4', { class: 'bk-mini-h', text: 'Blocks it uses' }), (x.components || []).length ? chipLinks(x.components, findBlock) : el('p', { class: 'muted', text: 'It uses no scene blocks yet.' })),
      feedbackBox(subjectOf(x), titleOf(x))));
    return li;
  }
  function webCard(x) {
    const li = el('li', { class: 'bk-card bk-card--web', id: anchorOf(x), 'aria-labelledby': `${anchorOf(x)}-t` });
    li.append(el('div', { class: 'bk-media bk-media--web is-ready', 'aria-hidden': 'true' }, webMotif()), el('div', { class: 'bk-body' }, head(x),
      el('p', { class: 'bk-beat-text' }, x.beat),
      el('div', { class: 'bk-actions' }, el('a', { class: 'button', href: x.url }, 'Open it', el('span', { class: 'visually-hidden', text: `: ${x.title}` })), el('a', { class: 'bk-link', href: `${REPO}/tree/dev/${x.path}`, text: 'Code' })),
      feedbackBox(subjectOf(x), x.title)));
    return li;
  }
  const fill = (k, items, make) => { const g = document.querySelector(`[data-grid=${k}]`); g.textContent = ''; for (const x of [...items].sort(byDate)) g.append(make(x)); };
  fill('scenes', sceneItems, sceneCard); fill('film', filmItems, sceneCard); fill('drafts', draftItems, draftCard); fill('web', webItems, webCard);
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && current) { const c = document.querySelector('.bk-card.is-playing'); stopCurrent(); c?.querySelector('[data-act=play]')?.focus(); } });

  // feedback: mount if the module is there
  fbMod = await feedbackModule();
  if (fbMod) {
    const panel = document.querySelector('[data-feedback-panel]');
    if (typeof fbMod.mountPanel === 'function') { const keep = [...panel.childNodes]; const restore = () => { panel.textContent = ''; panel.append(...keep); }; panel.textContent = ''; try { Promise.resolve(fbMod.mountPanel(panel, { catalogue: cat })).catch(restore); } catch { restore(); } }
    mountAll(cat);
  }
}

function webMotif() {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 320 180'); svg.setAttribute('focusable', 'false');
  const pts = [[60, 60], [120, 40], [180, 80], [250, 50], [90, 120], [160, 130], [230, 120], [280, 100], [40, 140]];
  const edges = [[0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [5, 2], [5, 6], [6, 7], [3, 7], [4, 8], [1, 5]];
  for (const [a, b] of edges) { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', pts[a][0]); l.setAttribute('y1', pts[a][1]); l.setAttribute('x2', pts[b][0]); l.setAttribute('y2', pts[b][1]); l.setAttribute('class', 'bk-w-edge'); svg.append(l); }
  pts.forEach(([x, y], i) => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', i === 2 ? 9 : 5); c.setAttribute('class', i === 2 ? 'bk-w-hot' : 'bk-w-node'); svg.append(c); });
  return svg;
}

// ---------- start: the old lab at /blocks/?scene=<id>, else the gallery (last, so every const above is ready) ----------
if (q.has('scene')) {
  for (const s of document.querySelectorAll('[data-gallery-part]')) s.hidden = true;
  document.querySelector('[data-lab]').hidden = false;
  document.title = `Scene lab: ${q.get('scene')}`;
  await import('/lab/harness.js');
} else {
  await gallery();
}

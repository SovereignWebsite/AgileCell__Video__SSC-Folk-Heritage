// Feedback from the page: enrol this browser by QR code once, then sign comments and send them as GitHub issues.
//
//   import { mountPanel, mountFeedback } from '/blocks/feedback/feedback.js';
//   await mountPanel(document.querySelector('#feedback'), { catalogue });            // once per page
//   await mountFeedback(card.querySelector('.fb'), { subject: 'block:ssc-graph', catalogue });  // once per card
//
// Dinis Cruz, 1 Dec 2026: "a way for me and Mondweep to provide feedback directly from that page (with enrolment via
// QR code)", reaching "a specific team in my account or Dinis'".
//
// 1. This browser's key for this site: made only when the person asks (a reader who only reads gets no key), with
//    WebCrypto in sgit pki's shape (RSA-OAEP 4096 to open, ECDSA P-256 to sign), private halves not extractable, kept in
//    this browser's IndexedDB; shown as a pki.sgit.ai key QR and its text, to send to the cell's agent by any channel.
// 2. The agent answers with an enrolment (tools/enrol.mjs): a name bound to this browser key for this site, signed by
//    the agent and sealed to this browser. The person shows it to the page: camera, picture, Paste, or its text.
// 3. A comment is a record signed with the browser key, carrying the enrolment (core.js). Send opens a pre-filled GitHub
//    issue on the cell's repository (the person files it, signed in to GitHub as themselves); Copy is the fallback.
//    No server, no token, no cookie: nothing leaves this page until the person files the issue or pastes the text.
//
// Reused, not rewritten: the browser key, sealed enrolment and QR handover are enrol.js of
// AgileCell__Video__Sovereign-Creation (tools/enrol.js, Apache-2.0, by cl-1.productions.sovereign-creation), itself
// the CRM's src/app/pki.js and You page (SovereignWebsite Site__Tool__CRM, Apache-2.0, by cell.email and crm.dev.a),
// with the camera scan and the "note boxes closed until signed in" idea of the Studio's signin.js (Site__Agent__Studio,
// Apache-2.0, by c.productions). Changes: the key is made on request; the panel and the comment boxes are separate
// mounts sharing one state; comments instead of approvals; issues instead of SG/Send. vendor/: pki.sgit.ai v0.2.28
// (CC BY 4.0, unedited), qrcode-generator 2.0.4 (MIT, Kazuhiko Arase), jsQR 1.4.0 (Apache-2.0, Cosmo Wolfe).
// By cl-1.productions.ssc's feedback engineer (an AI agent), 2026-12-01. Apache-2.0.
import { bundleOf, seal, parseEnvelope, unb64, b64, b64url, unpem, verifyBytes, RSA_GEN, EC, ECDSA } from './vendor/pki/v0.2.28/keys.js';
import { keyCode, parseQrText, parseCode } from './vendor/pki/v0.2.28/message.js';
import { checkEnrolment, trustedFrom, commentBytes, verifyComment, issueUrl, issueTitle, issueBody, COMMENT, MAX_TEXT, SUBJECT_RE } from './core.js';

const HERE = import.meta.url;
const MAX_URL = 8000; // GitHub refuses longer new-issue addresses

// ------------------------------------------------------------ this browser's key (enrol.js, the CRM's pki.js)
const DB = 'sws-browser-key', STORE = 'keys', IDENTITY = 'browser-identity';
function db() { return new Promise((ok, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }
async function idb(mode, fn) { const d = await db(); return new Promise((ok, no) => { const tx = d.transaction(STORE, mode); const req = fn(tx.objectStore(STORE)); tx.oncomplete = () => ok(req?.result); tx.onerror = () => no(tx.error); }); }
const get = (k) => idb('readonly', (s) => s.get(k)), put = (k, v) => idb('readwrite', (s) => s.put(v, k)), del = (k) => idb('readwrite', (s) => s.delete(k));

async function existingIdentity() { const have = await get(IDENTITY).catch(() => null); return have?.bundle && have.encrypt && have.sign ? have : null; }
async function identity(label = 'Feedback key, ' + location.host) {
  const have = await existingIdentity(); if (have) return have;
  const enc = await crypto.subtle.generateKey(RSA_GEN, false, ['encrypt', 'decrypt']);
  const sig = await crypto.subtle.generateKey(EC, false, ['sign', 'verify']);
  const encSpki = new Uint8Array(await crypto.subtle.exportKey('spki', enc.publicKey)), sigSpki = new Uint8Array(await crypto.subtle.exportKey('spki', sig.publicKey));
  const id = { bundle: await bundleOf(encSpki, sigSpki, label), encrypt: enc.privateKey, sign: sig.privateKey, created: new Date().toISOString() };
  await put(IDENTITY, id); return id;
}
const publicQrText = (id) => JSON.stringify({ v: 1, kind: 'pki.sgit.ai/qr/key/v1', fp: id.bundle.signing_fingerprint, label: String(id.bundle.label).slice(0, 80), code: keyCode(id.bundle).code });

async function unsealWith(privateKey, enc, signerBundles = []) {
  const env = parseEnvelope(enc); let raw;
  try { raw = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, privateKey, unb64(env.w)); } catch { throw new Error('not sealed to this browser\'s key'); }
  const aes = await crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['decrypt']); let bytes;
  try { bytes = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(env.i), tagLength: 128 }, aes, unb64(env.c))); } catch { throw new Error('changed on the way: the ciphertext does not check'); }
  const out = { bytes, text: null, signed: !!(env.s && env.f), signer: env.f || null, verified: null };
  try { out.text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { out.text = null; }
  if (out.signed) { const b = signerBundles.find((x) => x && x.signing_fingerprint === env.f); if (b) out.verified = await verifyBytes(b.sign, unb64(env.s), unb64(env.c)); }
  return out;
}
async function keep(id, name, text) { await put('secret:' + name, { enc: await seal(id.bundle, String(text)), saved: new Date().toISOString() }); }
async function recall(id, name) { const s = await get('secret:' + name); return s ? (await unsealWith(id.encrypt, s.enc)).text : null; }

// ------------------------------------------------------------ the shared state of one page
let CONF = null;
const S = { id: null, en: null, panelId: '', listeners: new Set() };
async function json(url) { const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw new Error(`${new URL(url).pathname} answers ${r.status}`); return r.json(); }
/** Load the teams and the trusted agents' public keys once per page. */
function conf(opts = {}) {
  return (CONF ||= (async () => {
    const teams = await json(new URL('teams.json', HERE));
    const keys = new URL(opts.keys || '../../keys/', HERE);
    const files = await Promise.all(teams.enrolers.map((e) => json(new URL(`${e}.json`, keys)).catch(() => null)));
    return { teams, trusted: trustedFrom(files.filter(Boolean)), catalogue: opts.catalogue || null };
  })());
}
const notify = () => { for (const f of S.listeners) f(); };
async function loadState() {
  S.id = await existingIdentity();
  S.en = null;
  if (S.id) {
    const text = await recall(S.id, 'enrolment').catch(() => null);
    if (text) { const msg = JSON.parse(text); try { S.en = { msg, ...(await checkEnrolment(msg, S.id.bundle.signing_fingerprint, (await conf()).trusted, { domain: location.host })) }; } catch (e) { S.en = { msg, error: e.message }; } }
  }
}
let LOADED = null;
const ensureState = () => (LOADED ||= loadState().then(notify));
const enrolled = () => S.id && S.en && !S.en.error;

/** Open a sealed enrolment (QR text, m1 text or a pki.sgit.ai link) with this browser's key, check it, keep it. */
async function receive(text) {
  const id = S.id || await identity(), { trusted } = await conf();
  const q = parseQrText(String(text).trim());
  if (q.kind !== 'sealed') throw new Error('that is a public key, not a sealed enrolment');
  const c = parseCode(q.code);
  if (c.to !== id.bundle.signing_fingerprint) throw new Error('sealed to another browser key, not this one');
  const signer = trusted.find((t) => t.bundle.signing_fingerprint === c.signer);
  if (!signer) throw new Error(`sealed and signed by a key this page does not trust (${c.signer || 'unsigned'}): refused`);
  const opened = await unsealWith(id.encrypt, c.enc, [signer.bundle]);
  if (opened.verified !== true) throw new Error('the envelope\'s signature does not check');
  let msg; try { msg = JSON.parse(opened.text); } catch { throw new Error('not an enrolment'); }
  if (msg.from !== c.signer) throw new Error('the envelope and the message name different signers');
  const en = await checkEnrolment(msg, id.bundle.signing_fingerprint, trusted, { domain: location.host });
  await keep(id, 'enrolment', JSON.stringify(msg));
  return en;
}

/** Sign a comment with this browser's enrolled key: the record (core.js). */
export async function signComment({ subject, to, text }) {
  if (!enrolled()) throw new Error('this browser is not enrolled');
  const sigSpki = unpem(S.id.bundle.sign).der;
  const rec = { kind: COMMENT, subject, to, text: String(text).replace(/\r\n/g, '\n').trim(), name: S.en.name, page: location.href.split('#')[0],
    at: new Date().toISOString(), key_fp: S.id.bundle.signing_fingerprint, key: b64url(sigSpki), enrolment: S.en.msg };
  rec.sig = b64(new Uint8Array(await crypto.subtle.sign(ECDSA, S.id.sign, commentBytes(rec))));
  await verifyComment(rec, (await conf()).trusted, { teams: (await conf()).teams }); // check before it leaves the page
  return rec;
}

// ------------------------------------------------------------ small helpers
const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'text') e.textContent = v; else if (k === 'class') e.className = v; else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v); } e.append(...kids.filter((x) => x != null)); return e; };
let N = 0; const uid = (p) => `fb-${p}-${++N}`;
let CSS = false;
const style = () => { if (CSS) return; CSS = true; document.head.append(el('link', { rel: 'stylesheet', href: new URL('feedback.css', HERE).href })); };
const dateOf = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
let JSQR = null;
const loadJsQR = () => (JSQR ||= new Promise((ok) => { if (window.jsQR) return ok(); const s = document.createElement('script'); s.src = new URL('vendor/jsqr/1.4.0/jsQR.js', HERE).href; s.onload = ok; s.onerror = ok; document.head.append(s); }));
// A QR picture's text (enrol.js): BarcodeDetector where there is one, else jsQR on a white margin, at the picture's size
// and then at twice its size with sharp edges.
async function qrFromPicture(file) {
  const bmp = await createImageBitmap(file); let t = null;
  if ('BarcodeDetector' in window) { try { const c = await new BarcodeDetector({ formats: ['qr_code'] }).detect(bmp); if (c.length) t = c[0].rawValue; } catch { /* fall back */ } }
  if (!t) await loadJsQR();
  const big = Math.max(bmp.width, bmp.height), scales = [Math.min(1, 2000 / big), ...(big < 1000 ? [2] : [])];
  for (const k of scales) { if (t || !window.jsQR) break;
    const pad = 48, cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k) + 2 * pad; cv.height = Math.round(bmp.height * k) + 2 * pad;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.imageSmoothingEnabled = k < 1; cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(bmp, pad, pad, cv.width - 2 * pad, cv.height - 2 * pad);
    const r = window.jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height); if (r) t = r.data; }
  if (!t) throw new Error('no QR code found in that picture: try a sharper picture, or paste its text');
  return t;
}
const looksLikeCode = (t) => /pki\.sgit\.ai|m1\./.test(t || ''); // clipboard text is used only if it looks like a sealed code
const MAX_FILE = 20 * 1024 * 1024;
async function copyText(text) { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } }

// ------------------------------------------------------------ the panel: one per page
/** This browser's key and enrolment state, and the QR enrolment flow. */
export async function mountPanel(root, { catalogue = null, keys } = {}) {
  style();
  const { teams } = await conf({ catalogue, keys });
  const agent = teams.enrolers[0];
  if (!root.id) root.id = 'feedback';
  S.panelId = root.id;
  root.classList.add('fb-panel');
  const h = uid('h');
  const state = el('p', { class: 'fb-state', role: 'status' });
  const forget = el('button', { type: 'button', class: 'fb-btn fb-quiet', text: 'Forget this enrolment', hidden: true });
  // step 1: the key
  const makeBtn = el('button', { type: 'button', class: 'fb-btn fb-primary', text: 'Make the key' });
  const keyStatus = el('p', { class: 'fb-meta', role: 'status' });
  const qrImg = el('img', { class: 'fb-qr', alt: 'QR code of this browser\'s public key for this site', hidden: true });
  const keyId = uid('key'), keyText = el('textarea', { id: keyId, class: 'fb-out', rows: '3', readonly: true, spellcheck: 'false' });
  const keyWrap = el('div', { hidden: true }, qrImg,
    el('p', { class: 'fb-row' }, el('button', { type: 'button', class: 'fb-btn', text: 'Copy key text', 'data-act': 'copy-key' }), el('button', { type: 'button', class: 'fb-btn', text: 'Copy QR picture', 'data-act': 'copy-qr' })),
    el('label', { for: keyId, text: 'Your key text (public, safe to share)' }), keyText);
  // step 2: send it
  const askLink = el('a', { class: 'fb-link', target: '_blank', rel: 'noopener', text: 'Send it as a GitHub issue' });
  const step2 = el('p', { class: 'fb-row', hidden: true }, askLink);
  // step 3: open the enrolment
  const sealedId = uid('sealed'), fileId = uid('file');
  const sealed = el('textarea', { id: sealedId, rows: '3', spellcheck: 'false', autocomplete: 'off' });
  const openBtn = el('button', { type: 'button', class: 'fb-btn fb-primary', text: 'Open the enrolment' });
  const scanBtn = el('button', { type: 'button', class: 'fb-btn', text: 'Scan with the camera' });
  const pasteBtn = el('button', { type: 'button', class: 'fb-btn', text: 'Paste' });
  const file = el('input', { id: fileId, type: 'file', accept: 'image/*,.txt,text/plain', class: 'fb-file' });
  const video = el('video', { class: 'fb-video', muted: true, playsinline: true, hidden: true, 'aria-label': 'Camera view: hold the enrolment QR code in front of the camera' });
  const stopBtn = el('button', { type: 'button', class: 'fb-btn', text: 'Stop the camera', hidden: true });
  const status = el('p', { class: 'fb-meta', role: 'status' });
  const steps = el('ol', { class: 'fb-steps' },
    el('li', {}, el('h3', { text: 'Make this browser\'s key' }),
      el('p', { text: 'Made here and kept in this browser only; its private half cannot leave it. Nothing is sent.' }),
      el('p', { class: 'fb-row' }, makeBtn), keyStatus, keyWrap),
    el('li', {}, el('h3', { text: `Send it to ${agent}` }),
      el('p', { text: `Send the QR picture or the key text, with your name, to ${agent}, the cell's agent, by any channel: its Claude session, a message, or a GitHub issue. It answers with an enrolment: your name bound to this browser, signed by the agent. It is never a password or a token.` }),
      step2),
    el('li', {}, el('h3', { text: 'Open the enrolment it sends back' }),
      el('p', { text: 'Show its QR code to the camera, choose a picture of it, press Paste, or paste its text below.' }),
      el('p', { class: 'fb-row' }, scanBtn, pasteBtn, el('label', { for: fileId, class: 'fb-btn fb-filelabel' }, 'Choose a picture', file)),
      video, el('p', { class: 'fb-row' }, stopBtn),
      el('label', { for: sealedId, text: 'Or paste the enrolment text' }), sealed, el('p', { class: 'fb-row' }, openBtn), status));
  const enrolSum = el('summary', { text: 'Enrol this browser (once, a few minutes)' });
  const enrolBox = el('details', { class: 'fb-enrol' }, enrolSum, steps);
  root.replaceChildren(
    el('h2', { id: h, text: 'Comment on this page' }),
    el('p', { text: `Dinis Cruz, Mondweep Chakravorty and the people they enrol can comment on each block and draft below. A comment is signed by your browser and sent as an issue on the cell's GitHub repository, for the team you choose. Anyone can read.` }),
    state, enrolBox, el('p', { class: 'fb-row' }, forget));
  root.setAttribute('aria-labelledby', h);

  const showKey = (id) => {
    const text = publicQrText(id);
    import('./vendor/qrcode-generator/2.0.4/qrcode.mjs').then(({ default: qrcode }) => {
      const qr = qrcode(0, 'M'); qr.addData(text); qr.make(); // level M: jsQR misses this size at level L (the CRM)
      qrImg.src = qr.createDataURL(4, 16); qrImg.hidden = false;
    }).catch(() => { keyStatus.textContent = 'The QR code could not be drawn: send the key text instead.'; });
    keyText.value = text; keyWrap.hidden = false; makeBtn.hidden = true; step2.hidden = false;
    keyStatus.textContent = `This browser's key: ${id.bundle.signing_fingerprint}.`;
    const body = `Please enrol this browser to comment on ${location.host}.\n\nName: (write your name here)\n\nThis browser's public key (safe to share):\n\n\`\`\`\n${text}\n\`\`\`\n`;
    askLink.href = `https://github.com/${teams.repo}/issues/new?title=${encodeURIComponent(`For ${agent}: enrolment request`)}&body=${encodeURIComponent(body)}`;
  };
  const show = () => {
    if (enrolled()) {
      state.replaceChildren(el('strong', { text: `Enrolled as ${S.en.name}` }), `, by ${S.en.by}, until ${dateOf(S.en.expires)}. Your comments are signed with this browser's key.`);
      forget.hidden = false; enrolBox.open = false; enrolSum.textContent = 'This browser\'s key, and enrolling again';
    } else {
      state.replaceChildren(el('strong', { text: 'This browser is not enrolled.' }), S.en?.error ? ` The enrolment kept here no longer holds (${S.en.error}): ask ${agent} for a new one.` : ' You can read everything; to comment, enrol it once.');
      forget.hidden = true; enrolSum.textContent = 'Enrol this browser (once, a few minutes)';
    }
    if (S.id) showKey(S.id);
  };
  makeBtn.addEventListener('click', async () => {
    makeBtn.disabled = true; keyStatus.textContent = 'Making the key (a few seconds)…';
    try { S.id = await identity(); show(); qrImg.focus?.(); } catch (e) { keyStatus.textContent = `This browser could not make its key: ${e.message}.`; makeBtn.disabled = false; }
  });
  keyWrap.addEventListener('click', async (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act; if (!act) return;
    if (act === 'copy-key') { keyText.select(); keyStatus.textContent = (await copyText(keyText.value)) ? 'Key text copied.' : 'Select the text and copy it.'; }
    if (act === 'copy-qr') {
      try { const png = await new Promise((ok, no) => { const img = new Image(); img.onload = () => { const m = 48, c = document.createElement('canvas'); c.width = img.width * 2 + 2 * m; c.height = img.height * 2 + 2 * m; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, m, m, img.width * 2, img.height * 2); c.toBlob((b) => (b ? ok(b) : no(new Error('no image'))), 'image/png'); }; img.onerror = () => no(new Error('no image')); img.src = qrImg.src; });
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]); keyStatus.textContent = 'QR picture copied.'; }
      catch { keyStatus.textContent = 'This browser could not copy the picture: press and hold it (or right-click it) and choose Copy, or use Copy key text.'; }
    }
  });
  const open = async (text) => {
    status.className = 'fb-meta'; status.textContent = 'Opening…';
    try { const en = await receive(text); S.id = S.id || await existingIdentity(); await loadState(); status.textContent = `Opened: enrolled as ${en.name}, signed by ${en.by}.`; sealed.value = ''; show(); notify(); }
    catch (e) { status.className = 'fb-meta fb-bad'; status.textContent = `Not opened: ${e.message}.`; }
  };
  openBtn.addEventListener('click', () => open(sealed.value));
  file.addEventListener('change', async () => { const f = file.files[0]; file.value = ''; if (!f) return;
    try { if (f.size > MAX_FILE) throw new Error('too big for a QR picture'); const text = /^image\//.test(f.type) || /\.(png|jpe?g|gif|webp|heic|bmp)$/i.test(f.name) ? await qrFromPicture(f) : await f.text(); await open(text); }
    catch (e) { status.className = 'fb-meta fb-bad'; status.textContent = `Not opened: ${e.message}.`; } });
  pasteBtn.addEventListener('click', async () => { status.className = 'fb-meta'; status.textContent = 'Allow Paste if the browser asks.';
    try {
      if (navigator.clipboard?.read) { for (const it of await navigator.clipboard.read()) { const t = it.types.find((x) => x.startsWith('image/')); if (t) return open(await qrFromPicture(await it.getType(t))); if (it.types.includes('text/plain')) { const s = await (await it.getType('text/plain')).text(); if (looksLikeCode(s)) return open(s); if (s.trim()) { status.textContent = 'The clipboard holds text, but not an enrolment.'; return; } } } }
      else if (navigator.clipboard?.readText) { const s = await navigator.clipboard.readText(); if (looksLikeCode(s)) return open(s); if (s.trim()) { status.textContent = 'The clipboard holds text, but not an enrolment.'; return; } }
      status.textContent = 'There is no QR picture or enrolment on the clipboard: copy it first, or choose the picture.';
    } catch { status.textContent = 'This browser did not let the page read the clipboard: choose the picture, or paste into the box below.'; } });
  // the camera: frames are read here and never leave the page
  let stream = null, timer = 0;
  const stop = () => { clearInterval(timer); timer = 0; if (stream) for (const t of stream.getTracks()) t.stop(); stream = null; video.hidden = true; stopBtn.hidden = true; scanBtn.hidden = false; };
  scanBtn.addEventListener('click', async () => {
    status.className = 'fb-meta';
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); }
    catch { status.textContent = 'The camera is not available here: choose a picture, press Paste, or paste the text.'; return; }
    video.srcObject = stream; video.hidden = false; stopBtn.hidden = false; scanBtn.hidden = true; await video.play().catch(() => {});
    status.textContent = 'Hold the enrolment QR code in front of the camera.';
    const det = 'BarcodeDetector' in window ? new BarcodeDetector({ formats: ['qr_code'] }) : null; if (!det) await loadJsQR();
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }); let busy = false;
    timer = setInterval(async () => {
      if (busy || !video.videoWidth) return; busy = true;
      try { let t = null;
        if (det) { const c = await det.detect(video).catch(() => []); if (c.length) t = c[0].rawValue; }
        else if (window.jsQR) { cv.width = video.videoWidth; cv.height = video.videoHeight; cx.drawImage(video, 0, 0); const r = window.jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height); if (r) t = r.data; }
        if (t && looksLikeCode(t)) { stop(); await open(t); }
      } finally { busy = false; }
    }, 300);
  });
  stopBtn.addEventListener('click', () => { stop(); status.textContent = 'Camera stopped.'; });
  forget.addEventListener('click', async () => { if (confirm('Forget the enrolment in this browser? The browser key stays.')) { await del('secret:enrolment'); await loadState(); show(); notify(); } });
  S.listeners.add(show); await ensureState(); show();
}

// ------------------------------------------------------------ a comment box: one per card
const titleOf = (subject, catalogue) => {
  const [kind, id] = subject.split(/:(.*)/s);
  const c = catalogue || {}, lists = kind === 'draft' ? [c.drafts] : [c.scene_blocks, c.web_blocks, c.film_scenes];
  for (const l of lists) { const hit = (l || []).find((x) => x.id === id); if (hit) return { title: hit.title, author: hit.author }; }
  return { title: id, author: null };
};
/** A comment box for one subject: "block:<id>", "draft:<slug>" or "page:<path>". */
export async function mountFeedback(root, { subject, catalogue = null } = {}) {
  style();
  if (!SUBJECT_RE.test(subject || '')) throw new Error('mountFeedback needs subject "block:<id>" or "draft:<slug>"');
  const C = await conf({ catalogue }), teams = C.teams, cat = catalogue || C.catalogue;
  const { title, author } = titleOf(subject, cat);
  const kind = subject.split(':')[0];
  const defTo = teams.to.some((t) => t.id === author) ? author : teams.default_to[kind] || teams.to[0].id;
  root.classList.add('fb-box');
  const toId = uid('to'), textId = uid('text'), countId = uid('count');
  const select = el('select', { id: toId });
  for (const g of [...new Set(teams.to.map((t) => t.team))]) select.append(el('optgroup', { label: g }, ...teams.to.filter((t) => t.team === g).map((t) => el('option', { value: t.id, text: t.label, selected: t.id === defTo }))));
  const text = el('textarea', { id: textId, rows: '4', maxlength: String(MAX_TEXT), 'aria-describedby': countId });
  const count = el('p', { id: countId, class: 'fb-meta', text: `Up to ${MAX_TEXT} characters.` });
  const send = el('button', { type: 'submit', class: 'fb-btn fb-primary', text: 'Sign and open a GitHub issue' });
  const copy = el('button', { type: 'button', class: 'fb-btn', text: 'Sign and copy' });
  const status = el('p', { class: 'fb-meta', role: 'status' });
  const result = el('p', { class: 'fb-row', hidden: true });
  const who = el('p', { class: 'fb-meta' });
  const form = el('form', { class: 'fb-form', novalidate: true },
    el('label', { for: toId, text: 'For' }), select,
    el('label', { for: textId }, 'Your comment on ', el('span', { class: 'fb-subject', text: title })), text, count,
    who, el('p', { class: 'fb-row' }, send, copy), status, result);
  const hint = el('p', { class: 'fb-hint' });
  const box = el('details', { class: 'fb-comment' }, el('summary', {}, 'Comment', el('span', { class: 'fb-vh', text: ` on ${title}` })), hint, form);
  root.replaceChildren(box);
  const render = () => {
    const on = enrolled();
    form.hidden = !on; hint.hidden = on;
    if (on) who.textContent = `Signed as ${S.en.name} with this browser's key. GitHub issues on the cell's repository are public.`;
    else hint.replaceChildren('To comment, enrol this browser once: see ', el('a', { href: '#' + (S.panelId || 'feedback'), text: 'Comment on this page' }), '.');
  };
  S.listeners.add(render); render(); ensureState();
  text.addEventListener('input', () => { count.textContent = `${text.value.length} of ${MAX_TEXT} characters.`; });
  const make = async () => {
    status.className = 'fb-meta'; result.hidden = true;
    if (!text.value.trim()) { status.className = 'fb-meta fb-bad'; status.textContent = 'Write a comment first.'; text.focus(); return null; }
    try {
      const rec = await signComment({ subject, to: select.value, text: text.value });
      const t = teams.to.find((x) => x.id === rec.to), opts = { toLabel: t?.label || rec.to, by: S.en.by };
      return { rec, url: issueUrl(teams.repo, rec, opts), body: issueBody(rec, opts), title: issueTitle(rec) };
    } catch (e) { status.className = 'fb-meta fb-bad'; status.textContent = `Not signed: ${e.message}.`; return null; }
  };
  const copyOut = async (m) => (await copyText(`${m.title}\n\n${m.body}`)) ? 'Copied: paste it to the team by any channel, or into a new issue.' : 'This browser did not let the page copy: select the text in the issue page instead.';
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); const m = await make(); if (!m) return;
    if (m.url.length > MAX_URL) { status.textContent = `Signed, but too long for a GitHub address. ${await copyOut(m)}`; return; }
    const link = el('a', { href: m.url, target: '_blank', rel: 'noopener', class: 'fb-link', text: 'Open the issue on GitHub' });
    result.replaceChildren(link, ' (GitHub asks you to sign in there; no account? use Sign and copy).'); result.hidden = false;
    window.open(m.url, '_blank', 'noopener');
    status.textContent = `Signed. The GitHub issue "${m.title}" opens in a new tab (or use the link below): press Create there to send it.`;
  });
  copy.addEventListener('click', async () => { const m = await make(); if (!m) return; status.textContent = `Signed. ${await copyOut(m)}`; });
}

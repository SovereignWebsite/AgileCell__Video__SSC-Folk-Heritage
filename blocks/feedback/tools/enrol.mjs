#!/usr/bin/env node
// Issue an enrolment for the feedback panel (feedback.js): a pki.sgit.ai message (m1) whose text binds a name to one
// browser key on this site, signed by this agent and sealed to that browser. The panel opens it, checks it is signed by
// an agent in teams.json "enrolers" and meant for its own browser key, and keeps it. It carries a name binding only,
// never an access token or a vault key (Dinis Cruz's rule of 1 Dec 2026).
//
//   node blocks/feedback/tools/enrol.mjs --key <the browser's key text, or a file holding it> --name "<their name>"
//        --sign-key <path to this agent's ECDSA P-256 signing private key> [--pass-file <path to its passphrase>]
//        [--agent site/keys/cl-1.productions.ssc.json] [--domain ssc-folk-heritage.video.cells.sovereignweb.site]
//        [--days 90] [--out-dir <folder outside this repository>]
//
// --key: what the person sent: the panel's key text ({"v":1,"kind":"pki.sgit.ai/qr/key/v1",...}), a k1. code or a
//   pki.sgit.ai/send/#k1. link, given directly or as a path to a file holding it.
// --sign-key: a PKCS8 private key, as DER, as "PRIVATE KEY" PEM, or as sgit's "ENCRYPTED PRIVATE KEY" PEM (then
//   --pass-file names the file holding its passphrase). For the agent that ran tools/setup-signing.sh that is
//   ~/.sg-send/keys/sha256_<its encryption fingerprint, ':' as '_'>/signing_private.pem with --pass-file ~/.sw-secret/sgit-pass.
//   The key is read into memory only; nothing private is printed, written or logged. The tool checks the key is the one
//   published in --agent before it signs.
// Prints the sealed enrolment (QR text: safe to send by any channel, only that browser can open it) on stdout. With
// --out-dir it also writes enrolment-<name>-<date>.txt and .png (the QR picture, read back with jsQR before writing).
//
// Adapted from tools/seal-for.mjs of AgileCell__Video__Sovereign-Creation (Apache-2.0, cl-1.productions.sovereign-creation),
// itself from the CRM's crm/tools/seal-for.mjs (Apache-2.0, crm.dev.a, SovereignWebsite Site__Tool__CRM): the same
// pki.sgit.ai compose / sealMessage / qrSealed and PNG writer. Changes: the key path is always given (no default key
// store), PEM and encrypted PEM read, the key given as text or file, defaults for this cell, a longer default expiry.
// By cl-1.productions.ssc's feedback engineer (an AI agent), 2026-12-01. Apache-2.0.
import { readFileSync, writeFileSync, existsSync, mkdirSync, realpathSync } from 'node:fs';
import { join, dirname, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { deflateSync, crc32 } from 'node:zlib';
const HERE = dirname(fileURLToPath(import.meta.url)), BLOCK = resolve(HERE, '..'), ROOT = resolve(BLOCK, '../..');
const M = await import(pathToFileURL(join(BLOCK, 'vendor/pki/v0.2.28/message.js')));
const K = await import(pathToFileURL(join(BLOCK, 'vendor/pki/v0.2.28/keys.js')));
const { ENROLMENT, checkEnrolment } = await import(pathToFileURL(join(BLOCK, 'core.js')));
const teams = JSON.parse(readFileSync(join(BLOCK, 'teams.json'), 'utf8'));
const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
const stop = (m, code = 1) => { console.error('enrol: ' + m); process.exit(code); };
const need = (k) => opt(k) || stop(`--${k} is needed (see the head of this file)`, 2);

// the person's browser key: text, or a file holding it
const keyArg = need('key');
const keyText = (existsSync(keyArg) ? readFileSync(keyArg, 'utf8') : keyArg).trim();
let q; try { q = M.parseQrText(keyText); } catch (e) { stop('--key is not a browser key: ' + e.message); }
if (q.kind !== 'key') stop('--key is a sealed message, not a public key');
const toBundle = await M.parseKeyCode(q.code);
if (!toBundle || (q.fp && toBundle.signing_fingerprint !== q.fp)) stop('the key code does not match its fingerprint');
const bad = await K.checkBundle(toBundle); if (bad.length) stop('the key code is not a good key: ' + bad.join('; '));
const name = need('name').trim(), domain = (opt('domain') || teams.domain).trim().toLowerCase(), days = Number(opt('days') || 90);
if (!name || name.length > 80 || /[\u0000-\u001f\u007f]/.test(name)) stop('--name must be 1 to 80 printable characters');
if (!/^[a-z0-9.-]+(:\d+)?$/.test(domain)) stop('--domain is a host name, for example ' + teams.domain);
if (!(days > 0 && days <= 366)) stop('--days is between 1 and 366');
let outDir = null;
if (opt('out-dir')) {
  outDir = resolve(opt('out-dir'));
  const rel = relative(realpathSync(ROOT), existsSync(outDir) ? realpathSync(outDir) : outDir);
  if (!rel.startsWith('..') && !isAbsolute(rel)) stop('--out-dir must be outside this repository (the enrolment is for one person, not for git)');
}

// this agent: the published public key, and the private signing key, in memory only
const agentFile = opt('agent') || join(ROOT, 'site/keys', `${teams.enrolers[0]}.json`);
const pub = JSON.parse(readFileSync(agentFile, 'utf8')), b = pub.bundle || pub;
const agentBundle = { v: 1, encrypt: b.encrypt, sign: b.sign, label: b.label, fingerprint: b.fingerprint, signing_fingerprint: b.signing_fingerprint };
const agentName = (pub.agent || b.label || '').split('@')[0];
if (!teams.enrolers.includes(agentName)) console.error(`enrol: note: ${agentName} is not in teams.json "enrolers" (${teams.enrolers.join(', ')}): the page will refuse this enrolment unless it trusts that agent.`);
const skPath = need('sign-key');
if (!existsSync(skPath)) stop(`no file at --sign-key ${skPath}`);
let signPkcs8;
try {
  const raw = readFileSync(skPath), asText = raw.toString('latin1');
  if (/-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(asText)) {
    const pass = opt('pass-file') ? readFileSync(opt('pass-file'), 'utf8').trim() : '';
    if (/ENCRYPTED PRIVATE KEY/.test(asText) && !pass) stop('--sign-key is encrypted: give --pass-file <path to its passphrase>');
    signPkcs8 = await K.decryptPrivate(asText, pass);
  } else signPkcs8 = new Uint8Array(raw);
} catch (e) { stop('the signing key could not be read: ' + e.message); }
const probe = K.utf8('enrol key check ' + Date.now());
try { if (!(await K.verifyBytes(agentBundle.sign, await K.signBytes(signPkcs8, probe), probe))) stop(`the signing key is not the one published in ${agentFile}`); }
catch { stop('the signing key is not an ECDSA P-256 PKCS8 key'); }
const from = { bundle: agentBundle, private: { sign: signPkcs8 } };

// the enrolment
const at = new Date().toISOString().replace(/\.\d+Z$/, 'Z'), expires = new Date(Date.now() + days * 864e5).toISOString().replace(/\.\d+Z$/, 'Z');
const text = JSON.stringify({ kind: ENROLMENT, name, domain, key: toBundle.signing_fingerprint, by: agentName });
const msg = await M.compose({ to: toBundle, from, text, at, expires });
await checkEnrolment(msg, toBundle.signing_fingerprint, [{ label: agentName, bundle: agentBundle }], { domain });
const { code } = await M.sealMessage(msg, toBundle, from);
const out = M.qrSealed({ to: toBundle.signing_fingerprint, from: agentBundle.signing_fingerprint, code });

if (outDir) {
  // the QR picture: qrcode-generator 2.0.4 (vendored), level M where it fits, else L; a wide white margin (8 modules)
  const { default: qrcode } = await import(pathToFileURL(join(BLOCK, 'vendor/qrcode-generator/2.0.4/qrcode.mjs')));
  let qr, level;
  for (const l of ['M', 'L']) { try { qr = qrcode(0, l); qr.addData(out); qr.make(); level = l; break; } catch { qr = null; } }
  if (!qr) stop('the sealed enrolment is too long for one QR code');
  const n = qr.getModuleCount(), cell = 6, pad = 8 * cell, size = n * cell + 2 * pad, rows = [], rgba = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) { const row = Buffer.alloc(1 + size); for (let x = 0; x < size; x++) { const mx = Math.floor((x - pad) / cell), my = Math.floor((y - pad) / cell), v = mx >= 0 && my >= 0 && mx < n && my < n && qr.isDark(my, mx) ? 0 : 255; row[1 + x] = v; rgba.fill(v, (y * size + x) * 4, (y * size + x) * 4 + 3); rgba[(y * size + x) * 4 + 3] = 255; } rows.push(row); }
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 0;
  const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(Buffer.concat(rows))), chunk('IEND', Buffer.alloc(0))]);
  const jsQR = createRequire(import.meta.url)(join(BLOCK, 'vendor/jsqr/1.4.0/jsQR.js'));
  const read = jsQR(rgba, size, size); if (!read || read.data !== out) stop('the QR picture does not read back: not written');
  mkdirSync(outDir, { recursive: true });
  const base = join(outDir, `enrolment-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'person'}-${at.slice(0, 10)}`);
  writeFileSync(base + '.txt', out + '\n'); writeFileSync(base + '.png', png);
  console.error(`enrol: QR level ${level}, read back. Written: ${base}.txt and .png`);
}
console.error(`enrol: enrolment of "${name}" for browser key ${toBundle.signing_fingerprint} on ${domain}, signed by ${agentName} (${agentBundle.signing_fingerprint}), valid until ${expires}. Send the text below (or the picture) to that person by any channel: only that browser can open it.`);
console.log(out);

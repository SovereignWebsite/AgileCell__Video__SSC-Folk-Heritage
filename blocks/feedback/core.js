// Signed comments from enrolled browsers, for a static site: the parts that run in the browser and in Node alike.
//
//   An enrolment (sws.enrolment/v1) binds a name to one browser's signing key on one site, signed by a trusted agent and
//   sealed to that browser (pki.sgit.ai m1). It carries a name binding only, never an access token or a vault key.
//   A comment (sws.comment/v1) is a small record signed with that browser key, carrying its enrolment, so anyone can
//   check who wrote it with the public keys in site/keys/ and nothing else:
//     { kind, subject, to, text, name, page, at, key_fp, key, enrolment, sig }
//   sig is ECDSA P-256 / SHA-256 (raw r||s, base64) over canon(record without sig) + "\n", pki.sgit.ai's statement form.
//   key is the browser's signing public key (SPKI, base64url); key_fp is its sgit fingerprint, which the enrolment names.
//
// checkEnrolment is copied unchanged from enrol.js of AgileCell__Video__Sovereign-Creation (tools/enrol.js, Apache-2.0,
// by cl-1.productions.sovereign-creation), which reused the CRM's code (SovereignWebsite Site__Tool__CRM, Apache-2.0).
// The pki.sgit.ai format code is vendor/pki/v0.2.28 (by the sgit project, CC BY 4.0, unedited).
// The comment record, its issue form and verifyComment are new here. By cl-1.productions.ssc's feedback engineer (an AI
// agent), 2026-12-01. Apache-2.0.
import { canon, fingerprint, unb64, unb64url, verifyBytes, utf8 } from './vendor/pki/v0.2.28/keys.js';
import { verifyMessage, KIND } from './vendor/pki/v0.2.28/message.js';

export const ENROLMENT = 'sws.enrolment/v1';
export const COMMENT = 'sws.comment/v1';
export const MAX_TEXT = 2000;
export const SUBJECT_RE = /^(block|draft|page):[A-Za-z0-9][A-Za-z0-9._\/-]{0,100}$/;
const CTRL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

// ------------------------------------------------------------ the enrolment, checked (from enrol.js, unchanged)
/** Check an enrolment (the inner pki.sgit.ai message, signed by its agent) for a browser key's signing fingerprint.
    trusted: [{ label, bundle }]. at: the time it is used (ISO). domain: the site it must name, when given.
    Returns { name, domain, key, by, expires, issued }; throws with the reason otherwise. */
export async function checkEnrolment(msg, keyFp, trusted, { at = new Date().toISOString(), domain = '' } = {}) {
  if (!msg || msg.kind !== KIND || msg.v !== 1) throw new Error('not a pki.sgit.ai message');
  if (msg.grant || msg.files) throw new Error('an enrolment carries a name only, never a key or a file: refused');
  const signer = (trusted || []).find((t) => t.bundle?.signing_fingerprint === msg.from);
  if (!msg.sig || !signer) throw new Error(`not signed by a trusted key (${msg.from || 'unsigned'})`);
  if ((await verifyMessage(msg, signer.bundle)) !== true) throw new Error('the enrolment\'s signature does not check');
  if (msg.to !== keyFp) throw new Error('the enrolment is for another browser key');
  if (!msg.expires) throw new Error('the enrolment has no expiry');
  const when = Date.parse(at), exp = Date.parse(msg.expires), made = Date.parse(msg.at);
  if (!(when <= exp)) throw new Error(`the enrolment expired at ${msg.expires}`);
  if (!(when >= made - 5 * 60e3)) throw new Error('used before the enrolment was made');
  let e; try { e = JSON.parse(msg.text); } catch { throw new Error('not an enrolment'); }
  if (!e || e.kind !== ENROLMENT || typeof e.name !== 'string' || !e.name.trim() || e.name.length > 80 || /[\u0000-\u001f\u007f]/.test(e.name)) throw new Error('not an enrolment');
  if (e.key !== keyFp) throw new Error('the enrolment names another browser key');
  if (domain && e.domain !== domain) throw new Error(`the enrolment is for ${e.domain}, not ${domain}`);
  return { name: e.name, domain: e.domain, key: e.key, by: signer.label, expires: msg.expires, issued: msg.at };
}

// ------------------------------------------------------------ the comment record
/** The trusted list from public key files (site/keys/<id>.json, { agent, status, bundle }): [{ label, bundle }]. */
export function trustedFrom(files) {
  return files.filter((k) => k && k.bundle && k.status !== 'retired').map((k) => ({ label: String(k.agent || k.bundle.label).split('@')[0],
    bundle: { v: 1, encrypt: k.bundle.encrypt, sign: k.bundle.sign, label: k.bundle.label, fingerprint: k.bundle.fingerprint, signing_fingerprint: k.bundle.signing_fingerprint } }));
}
/** The bytes a comment's signature covers. */
export const commentBytes = (rec) => { const { sig, ...rest } = rec; return utf8(canon(rest) + '\n'); };

/** Check the shape of a comment before anything else is done with it. Throws with the reason. */
export function checkShape(rec, teams = null) {
  if (!rec || typeof rec !== 'object' || Array.isArray(rec)) throw new Error('not a comment record');
  if (rec.kind !== COMMENT) throw new Error(`not a ${COMMENT} record`);
  const allowed = ['at', 'enrolment', 'key', 'key_fp', 'kind', 'name', 'page', 'sig', 'subject', 'text', 'to'];
  const extra = Object.keys(rec).filter((k) => !allowed.includes(k)); if (extra.length) throw new Error(`unexpected fields (${extra.join(', ')})`);
  for (const k of allowed) if (k !== 'enrolment' && typeof rec[k] !== 'string') throw new Error(`${k} is missing or not text`);
  if (!SUBJECT_RE.test(rec.subject)) throw new Error('the subject is not block:<id>, draft:<slug> or page:<path>');
  if (!rec.text.trim() || rec.text.length > MAX_TEXT || CTRL.test(rec.text)) throw new Error(`the text is empty, longer than ${MAX_TEXT} characters or has control characters`);
  if (!rec.to.trim() || rec.to.length > 80 || CTRL.test(rec.to) || /\n/.test(rec.to)) throw new Error('"to" is not a name');
  if (teams && !teams.to.some((t) => t.id === rec.to)) throw new Error(`"to" (${rec.to}) is not one of the teams`);
  let u; try { u = new URL(rec.page); } catch { throw new Error('the page is not an address'); }
  if (!/^https?:$/.test(u.protocol)) throw new Error('the page is not a web address');
  if (Number.isNaN(Date.parse(rec.at))) throw new Error('the time is not a time');
  if (!/^sha256:[0-9a-f]{16}$/.test(rec.key_fp)) throw new Error('key_fp is not a fingerprint');
  return u;
}

/** Verify a comment record: shape, browser key, enrolment (trusted agent, this key, the page's site, not expired when
    signed), name, and the signature. trusted: [{ label, bundle }]. domain: the site it must be for, when given.
    Returns { name, by, enrolment, to, subject, text, page, at, key_fp }; throws with the reason otherwise. */
export async function verifyComment(rec, trusted, { domain = '', teams = null } = {}) {
  const page = checkShape(rec, teams);
  let der; try { der = unb64url(rec.key); } catch { throw new Error('the browser key is not readable'); }
  if ((await fingerprint(der)) !== rec.key_fp) throw new Error('the browser key does not match key_fp');
  const en = await checkEnrolment(rec.enrolment, rec.key_fp, trusted, { at: rec.at, domain: page.host });
  if (domain && en.domain !== domain) throw new Error(`the enrolment is for ${en.domain}, not ${domain}`);
  if (rec.name !== en.name) throw new Error(`signed as ${rec.name}, enrolled as ${en.name}`);
  let ok = false; try { ok = await verifyBytes(der, unb64(rec.sig), commentBytes(rec)); } catch { ok = false; }
  if (ok !== true) throw new Error('the signature does not check: the record was changed, or not signed by this key');
  return { name: en.name, by: en.by, enrolment: en, to: rec.to, subject: rec.subject, text: rec.text, page: rec.page, at: rec.at, key_fp: rec.key_fp };
}

// ------------------------------------------------------------ the GitHub issue that carries it
const FENCE = 'sws-comment';
/** The record as JSON safe inside a Markdown code fence (backticks and tildes escaped; the same JSON when parsed). */
const fenced = (rec) => JSON.stringify(rec, null, 1).replace(/`/g, '\\u0060').replace(/~/g, '\\u007e');
export const issueTitle = (rec) => `For ${rec.to}: ${rec.subject}`;
export function issueBody(rec, { toLabel = rec.to, by = '' } = {}) {
  const quote = rec.text.split('\n').map((l) => '> ' + l).join('\n');
  return `**For:** ${toLabel}\n**About:** ${rec.subject}\n**From:** ${rec.name}${by ? `, enrolled by ${by}` : ''}\n**Page:** ${rec.page}\n\n${quote}\n\n---\n`
    + `Signed in the browser of the person named above. Any agent can check who wrote it: save this issue's body to a file and run \`node blocks/feedback/tools/verify.mjs <file>\`, or \`node blocks/feedback/tools/verify.mjs --issue <number>\`.\n\n`
    + '```' + FENCE + '\n' + fenced(rec) + '\n```\n';
}
export const issueUrl = (repo, rec, opts) => `https://github.com/${repo}/issues/new?title=${encodeURIComponent(issueTitle(rec))}&body=${encodeURIComponent(issueBody(rec, opts))}`;
/** The record in an issue body (or a file holding the record alone). Throws when there is none, or more than one. */
export function recordFromText(text) {
  const s = String(text || '').replace(/\r\n/g, '\n');
  const blocks = [...s.matchAll(/^(`{3,}|~{3,})[ \t]*sws-comment[ \t]*\n([\s\S]*?)\n\1[ \t]*$/gm)].map((m) => m[2]);
  if (blocks.length > 1) throw new Error('more than one signed comment in this text: check them one at a time');
  const json = blocks[0] ?? (s.trim().startsWith('{') ? s.trim() : null);
  if (json == null) throw new Error('no signed comment (a ```sws-comment block) in this text');
  try { return JSON.parse(json); } catch { throw new Error('the signed comment is not valid JSON'); }
}
/** Does the human-readable part of an issue body still say what the record says? (The record is what counts.) */
export function visibleMatches(body, rec) {
  const human = String(body || '').replace(/\r\n/g, '\n').split(/^(`{3,}|~{3,})[ \t]*sws-comment/m)[0];
  return human.includes(rec.text.split('\n').map((l) => '> ' + l).join('\n'));
}

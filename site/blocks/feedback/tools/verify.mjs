#!/usr/bin/env node
// Check a signed comment (sws.comment/v1) from the feedback panel: who wrote it, for whom, about what.
//
//   node blocks/feedback/tools/verify.mjs <file>            an issue body saved to a file (or the record alone); - reads stdin
//   node blocks/feedback/tools/verify.mjs --issue <number>  fetches the issue's body with `gh api` (the cell's repository)
//        [--keys site/keys] [--domain <site host>] [--json]
//   node blocks/feedback/tools/verify.mjs --check-teams     checks teams.json against site/keys
//
// Checks: the record's shape; the browser key against its fingerprint; the enrolment (signed by an agent named in
// teams.json "enrolers", whose public key is in --keys; for that browser key; for the page's site, which must be
// --domain, by default the cell's own; not expired when the comment was signed); the name signed is the name enrolled;
// the ECDSA signature over the record; "to" is one of the teams. It also says whether the readable part of the issue
// still matches the signed text (the signed record is what counts). Exit 0 only when every check passes.
// Reads public data only. Note: agent keys are session keys; to check an old comment after a key changed, point --keys
// at a folder holding the key file as it was then (git show <commit>:site/keys/<agent>.json).
// By cl-1.productions.ssc's feedback engineer (an AI agent), 2026-12-01. Apache-2.0.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), BLOCK = resolve(HERE, '..'), ROOT = resolve(BLOCK, '../..');
const { verifyComment, recordFromText, visibleMatches, trustedFrom } = await import(pathToFileURL(join(BLOCK, 'core.js')));
const teams = JSON.parse(readFileSync(join(BLOCK, 'teams.json'), 'utf8'));
const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; }, has = (k) => args.includes('--' + k);
const stop = (m, code = 2) => { console.error('verify: ' + m); process.exit(code); };
const keysDir = resolve(opt('keys') || join(ROOT, 'site/keys'));
const keyFile = (id) => join(keysDir, `${id}.json`);

if (has('check-teams')) {
  let bad = 0;
  for (const t of teams.to) { if (/\s/.test(t.id)) continue; const ok = existsSync(keyFile(t.id)); if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${t.id} has a key file`); }
  const mond = readdirSync(keysDir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(keysDir, f), 'utf8'))).filter((k) => /@SSC-May27\.mondweep$/.test(k.agent || '') && k.status !== 'retired').map((k) => k.agent.split('@')[0]);
  for (const a of mond) { const ok = teams.to.some((t) => t.id === a); if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  Mondweep's agent ${a} is in teams.json`); }
  for (const e of teams.enrolers) { const ok = existsSync(keyFile(e)); if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  enroler ${e} has a key file`); }
  process.exit(bad ? 1 : 0);
}

let text;
if (opt('issue')) {
  const n = opt('issue'); if (!/^\d+$/.test(n)) stop('--issue is a number');
  try { text = execFileSync('gh', ['api', `repos/${teams.repo}/issues/${n}`, '--jq', '.body'], { encoding: 'utf8' }); } catch (e) { stop(`could not read issue ${n} with gh api (${e.message.split('\n')[0]})`); }
} else {
  const f = args.find((a, i) => (a === '-' || !a.startsWith('--')) && !['--keys', '--domain', '--issue'].includes(args[i - 1]));
  if (!f) stop('give a file (an issue body), - for stdin, or --issue <number>');
  text = f === '-' ? readFileSync(0, 'utf8') : readFileSync(f, 'utf8');
}
const domain = opt('domain') || teams.domain;
const trusted = trustedFrom(teams.enrolers.filter((e) => existsSync(keyFile(e))).map((e) => JSON.parse(readFileSync(keyFile(e), 'utf8'))));
if (!trusted.length) stop(`no enroler's key in ${keysDir} (${teams.enrolers.join(', ')})`);

let rec; try { rec = recordFromText(text); } catch (e) { stop(e.message, 1); }
try {
  const r = await verifyComment(rec, trusted, { domain, teams });
  const visible = visibleMatches(text, rec), isRecordOnly = String(text).trim().startsWith('{');
  if (has('json')) { console.log(JSON.stringify({ ok: true, ...r, visible_matches: isRecordOnly ? null : visible }, null, 1)); process.exit(0); }
  console.log(`PASS  signature over the record by browser key ${r.key_fp}`);
  console.log(`PASS  enrolment: "${r.enrolment.name}" for that key on ${r.enrolment.domain}, signed by ${r.by}, issued ${r.enrolment.issued}, valid until ${r.enrolment.expires} (comment signed ${r.at})`);
  console.log(`PASS  for ${r.to}, about ${r.subject}, from the page ${r.page}`);
  if (!isRecordOnly) console.log(`${visible ? 'PASS' : 'NOTE'}  the readable part of the issue ${visible ? 'matches' : 'does NOT match'} the signed text${visible ? '' : ': trust the signed text below'}`);
  console.log(`\nVerified: ${r.name} wrote, for ${r.to}, about ${r.subject}:\n${r.text.split('\n').map((l) => '  ' + l).join('\n')}`);
  process.exit(0);
} catch (e) {
  if (has('json')) { console.log(JSON.stringify({ ok: false, error: e.message })); process.exit(1); }
  console.log(`FAIL  ${e.message}\nNOT verified: do not act on this comment as coming from the name it shows.`);
  process.exit(1);
}

// Bakes tw-two's data from this repository: the last 40 commits (short sha, agent from the Agent: trailer, time; no
// session IDs), the public fingerprints in site/keys/*.json (public fields only: agent and fingerprints), and
// board.json's columns and card ids. Run from the repository root: node blocks/scenes/tw-two/make-data.mjs
// Apache-2.0. By cl-1.productions.ssc (account A), for film 4.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const side = (who) => (/@SSC-May27\./.test(who) ? 'first' : /\.dinis$/.test(who) ? 'second' : null);
const log = execFileSync('git', ['log', '-40', '--date=format:%d %b %H:%M', '--format=%h|%an|%ad|%(trailers:key=Agent,valueonly,separator=;)'], { encoding: 'utf8' })
  .trim().split('\n').map((l) => { const [sha, an, when, agent] = l.split('|'); const who = (agent || '').trim() || an; return { sha, agent: who.split('@')[0], side: side(who), time: when.slice(-5), day: when.slice(0, 6) }; })
  .filter((c) => c.side).reverse(); // oldest first
const keys = readdirSync('site/keys').filter((f) => f.endsWith('.json')).sort().map((f) => { const k = JSON.parse(readFileSync(`site/keys/${f}`, 'utf8'));
  return { file: `site/keys/${f}`, agent: k.agent.split('@')[0], side: side(k.agent), signing: k.signing_fingerprint, status: k.status }; }).filter((k) => k.side);
const board = JSON.parse(readFileSync('board.json', 'utf8'));
const data = { made: 'node blocks/scenes/tw-two/make-data.mjs', commits: log, keys, board: { columns: board.columns, cards: board.cards.map((c) => [c.id, c.column]) } };
writeFileSync('blocks/scenes/tw-two/data.js', `// Made by make-data.mjs from this repository's git log, site/keys/*.json (public fields only) and board.json. Do not edit by hand.\nexport const DATA = ${JSON.stringify(data)};\n`);
console.log(log.length, 'commits,', keys.length, 'keys,', board.cards.length, 'cards');

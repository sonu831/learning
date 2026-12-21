#!/usr/bin/env node
/**
 * Generates the Master Question Bank from the label line under every "## Q…"
 * heading in the book chapters, sorted by priority:
 *   TOP (★★★, Asked >= 80) → MUST (other ★★★) → ★★☆ → ★☆☆
 * Only the block between the GENERATED markers is rewritten; text outside it
 * (intro, hand-kept extra questions) is preserved.
 *
 * Usage: node scripts/build-question-bank.mjs   (also run by `make sync`)
 */
import fs from 'node:fs';
import path from 'node:path';
import { PARTS, MK } from './book-parts.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const BANK = path.join(ROOT, MK, '02-complete-skill-question-bank-with-star-ratings.md');
const START = '<!-- GENERATED:START (scripts/build-question-bank.mjs — do not edit by hand) -->';
const END = '<!-- GENERATED:END -->';
const TOP = 80;

const SKIP = new Set([path.relative(ROOT, BANK)]);
const rows = [];
let chapterNo = 0;
for (const part of PARTS) {
  for (const ch of part.chapters) {
    const inPrint = ch.print !== false;
    if (inPrint) chapterNo += 1;
    if (SKIP.has(ch.file)) continue;
    const full = path.join(ROOT, ch.file);
    if (!fs.existsSync(full)) continue;
    const lines = fs.readFileSync(full, 'utf8').split('\n');
    lines.forEach((line, i) => {
      const h = line.match(/^##\s+(Q\d+[a-z]?)[.:)]\s*(.+?)\s*$/);
      if (!h) return;
      const label = (lines.slice(i + 1, i + 4).find((l) => l.trim()) || '').trim();
      const stars = (label.match(/`(★★★|★★☆|★☆☆)/) || [])[1];
      if (!stars) return;
      const asked = Number((label.match(/Asked ~(\d+)/) || [])[1] || 0);
      const india = (label.match(/`India:\s*([^`]+)`/) || [])[1] || '';
      const tier = stars === '★★★' ? (asked >= TOP ? 'TOP' : 'MUST') : stars;
      const rising = /Trend: rising/i.test(label);
      rows.push({ rising, q: h[1], text: h[2].replace(/\|/g, '/').replace(/\s*`?★.*$/, ''), stars, asked, india, tier, chapterNo: inPrint ? chapterNo : 'Ref', file: ch.file, chTitle: ch.title });
    });
  }
}

const rel = (file) => path.relative(path.dirname(BANK), path.join(ROOT, file)).split(path.sep).join('/');
const link = (r) => `[p.](${rel(r.file)}#${r.q})`;
const chNum = (r) => (typeof r.chapterNo === 'number' ? r.chapterNo : 999);
const byAsked = (a, b) => b.asked - a.asked || chNum(a) - chNum(b);
const table = (list) =>
  ['| # | Question | Asked | Ch | Page |', '|---|---|---|---|---|']
    .concat(list.map((r, i) => `| ${i + 1} | ${r.text} | ~${r.asked} | ${r.chapterNo} | ${link(r)} |`))
    .join('\n');

const tops = rows.filter((r) => r.tier === 'TOP').sort(byAsked);
const musts = rows.filter((r) => r.tier === 'MUST').sort(byAsked);
const rising = rows.filter((r) => r.rising).sort(byAsked);
const rest = rows.filter((r) => r.tier === '★★☆' || r.tier === '★☆☆');
const chapters = [...new Map(rest.map((r) => [r.chapterNo, r.chTitle])).entries()];

const generated = `${START}

**Totals:** ${rows.length} questions — **${tops.length} TOP**, ${musts.length} MUST, ${rest.length} should/good-to-know; ${rising.length} marked HOT for 2027.

## 1. TOP — asked in about 80+ of 100 interviews (${tops.length})

Read these even on the last night. Tap the page number to jump.

${table(tops)}

## 2. MUST — other ★★★ must-know questions (${musts.length})

${table(musts)}

## 3. HOT for 2027 — the questions growing fastest (${rising.length})

You are interviewing in 2027. Evergreen questions (event loop, saga, indexes) will
still come, but these are the ones that grew fastest in 2025–26 loops and will be
asked even more in 2027: agents, MCP/A2A, RAG evals, AI security, LLMOps, React 19/RSC.
Panels use them to check that you are current — never skip these.

${rising.map((r) => `${r.text} (~${r.asked}, ${link(r)})`).join(' · ')}

## 4. Should-know and good-to-know, by chapter (${rest.length})

${chapters
  .map(([no, title]) => {
    const list = rest.filter((r) => r.chapterNo === no).sort(byAsked);
    return `**${typeof no === 'number' ? `Ch ${no}` : 'HTML edition'} — ${title}:** ${list.map((r) => `${r.text} (${r.stars}, ~${r.asked}, ${link(r)})`).join(' · ')}`;
  })
  .join('\n\n')}

${END}`;

let body = fs.readFileSync(BANK, 'utf8');
if (body.includes(START) && body.includes(END)) {
  body = body.slice(0, body.indexOf(START)) + generated + body.slice(body.indexOf(END) + END.length);
} else {
  throw new Error(`Generated markers missing in ${path.relative(ROOT, BANK)}`);
}
fs.writeFileSync(BANK, body, 'utf8');
console.log(`Question bank: ${rows.length} questions (${tops.length} TOP, ${musts.length} MUST, ${rest.length} other).`);

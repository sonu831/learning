#!/usr/bin/env node
/**
 * Checks every book chapter (PARTS) against the print + template rules in
 * .agents/skills/atlas-content-author/SKILL.md. Exit code 1 on errors.
 *
 *   errors   : missing label line under "## Q…", code line > 90 chars,
 *              table > 5 columns, mermaid > 12 nodes, dead relative .md link,
 *              no architecture/flow diagram in the first 30% of a chapter
 *   warnings : chapter without "Say it" scripts, no fun fact / interview moment
 *
 * Usage: node scripts/lint-book.mjs [--quiet]
 */
import fs from 'node:fs';
import path from 'node:path';
import { PARTS } from './book-parts.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const quiet = process.argv.includes('--quiet');
const NO_QUESTIONS = /00-edition-notes|START-HERE|system-design\/README|02-complete-skill-question-bank|02-master-2027-checklist|05-month4-staff-system-design/;
const NO_ARCH = /00-edition-notes|02-complete-skill-question-bank|02-master-2027-checklist/;
let errors = 0;
let warnings = 0;

const depthOnly = process.argv.includes('--depth');
const report = (level, file, line, msg) => {
  if (level === 'error') errors++;
  else warnings++;
  if (depthOnly && !/^thin /.test(msg)) return;
  if (!quiet || level === 'error') console.log(`${level.toUpperCase().padEnd(7)} ${file}${line ? `:${line}` : ''}  ${msg}`);
};

for (const part of PARTS) {
  for (const ch of part.chapters) {
    const file = ch.file;
    const full = path.join(ROOT, file);
    if (!fs.existsSync(full)) {
      report('error', file, 0, 'chapter file missing');
      continue;
    }
    const lines = fs.readFileSync(full, 'utf8').split('\n');
    let fence = null;
    let mermaidNodes = new Set();
    let mermaidStart = 0;
    let firstDiagram = -1;
    let mindmapLines = 0;

    lines.forEach((line, i) => {
      const n = i + 1;
      const f = line.match(/^\s*(```+|~~~+)\s*(\w*)/);
      if (f) {
        if (!fence) {
          fence = f[2] || 'text';
          if (fence === 'mermaid') {
            mermaidNodes = new Set();
            mermaidStart = n;
          }
        } else {
          if (fence === 'mermaid' && mindmapLines > 0) {
            if (mindmapLines > 30) report('error', file, mermaidStart, `mindmap has ${mindmapLines} items (max 30)`);
          } else if (fence === 'mermaid' && mermaidNodes.size > 12) report('error', file, mermaidStart, `mermaid has ${mermaidNodes.size} nodes (max 12)`);
          mindmapLines = 0;
          fence = null;
        }
        return;
      }
      if (fence === 'mermaid') {
        if (/^\s*mindmap\b/.test(line) || mindmapLines) { mindmapLines++; if (firstDiagram < 0) firstDiagram = i; return; }
        if (firstDiagram < 0 && /^\s*(flowchart|graph|sequenceDiagram)\b/.test(line)) firstDiagram = i;
        if (/^\s*(participant|actor)\s+(\w+)/.test(line)) mermaidNodes.add(line.trim().split(/\s+/)[1]);
        else if (/->>|-->>|-x|-\)/.test(line) && !/^\s*(flowchart|graph)/.test(line)) {
          for (const m of line.matchAll(/(\w+)\s*-{1,2}[>x)]{1,2}[+-]?\s*(\w+)/g)) mermaidNodes.add(m[1]).add(m[2]);
        } else if (!/^\s*(flowchart|graph|sequenceDiagram|stateDiagram|subgraph|end\b|%%|classDef|class |style |linkStyle|direction |click )/.test(line)) {
          const bare = line
            .replace(/"[^"]*"/g, '')
            .replace(/(-->[^:]*):.*$/, '$1')
            .replace(/\|[^|]*\|/g, ' ')
            .replace(/\[[^\]]*\]|\([^)]*\)|\{[^}]*\}/g, '')
            .replace(/:::\w+/g, '');
          for (const m of bare.matchAll(/\b([A-Za-z_][\w]*)\b/g)) {
            if (!/^(TD|LR|TB|BT|RL|end|state|as|o|x)$/.test(m[1])) mermaidNodes.add(m[1]);
          }
        }
        return;
      }
      if (fence) {
        if (line.length > 90) report('error', file, n, `code line is ${line.length} chars (max 90)`);
        return;
      }
      if (/^\s*\|.*\|\s*$/.test(line) && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] || '')) {
        const cols = line.replace(/\\\|/g, '').split('|').length - 2;
        if (cols > 5) report('error', file, n, `table has ${cols} columns (max 5)`);
      }
      if (/^##\s+Q\d+[a-z]?[.:)]/.test(line)) {
        const next = (lines.slice(i + 1, i + 4).find((l) => l.trim()) || '').trim();
        if (!/^`★[★☆]{2}[^`]*`\s*·\s*`Asked ~\d+\/100/.test(next)) report('error', file, n, 'question heading without label line right under it');
      }
      for (const m of line.matchAll(/\]\(([^)#\s]+\.md)(#[^)]*)?\)/g)) {
        if (/^https?:/.test(m[1])) continue;
        const target = path.resolve(path.dirname(full), decodeURI(m[1]));
        if (!fs.existsSync(target)) report('error', file, n, `dead link: ${m[1]}`);
        else if (m[2] && /^#[CQ]\d+[a-z]?$/i.test(m[2])) {
          const id = m[2].slice(1).toUpperCase();
          const re = new RegExp(`^##\\s+${id}[.:)]`, 'm');
          if (!re.test(fs.readFileSync(target, 'utf8'))) report('error', file, n, `dead anchor: ${m[1]}${m[2]}`);
        }
      }
    });

    const text = lines.join('\n');
    if (!NO_ARCH.test(file) && (firstDiagram < 0 || (firstDiagram / lines.length > 0.3 && firstDiagram > 60))) {
      report('error', file, 0, 'no architecture/flow diagram in the first 30% of the chapter');
    }
    if (!NO_QUESTIONS.test(file) && /^##\s+Q\d/m.test(text) && !/\*\*Say it\b/.test(text)) {
      report('warn', file, 0, 'questions but no "Say it in the interview" scripts');
    }
    // Active-learning layer (SKILL §3b) on ★★★ concepts
    const concepts = text.split(/^(?=##\s+C\d+[a-z]?[.:)])/m).slice(1);
    for (const c of concepts) {
      const head = c.split('\n')[0];
      // strip fenced code first so '# comment' lines inside code don't end the concept
      const noCode = c.replace(/^.*\n/, '').replace(/^```[\s\S]*?^```/gm, '');
      const body = noCode.split(/^#{1,2}\s(?!#)/m)[0];
      if (/`★(★☆|☆☆)/.test(c.split('\n').slice(0, 4).join(' '))) continue;
      if (!/\*\*Think first:\*\*/.test(body)) report('error', file, 0, `no "Think first" in ${head.slice(3, 50)}`);
      if (!/\*\*Quick check/.test(body)) report('error', file, 0, `no "Quick check" in ${head.slice(3, 50)}`);
      if (/\*\*(Quick check|Predict the output|Spot the bug)/.test(body) && !/\*\*Answers?\b[^*]*:\*\*/.test(body))
        report('error', file, 0, `check without "Answers" in ${head.slice(3, 50)}`);
    }
    if (concepts.length && !/\*\*Draw from memory:\*\*/.test(text)) report('error', file, 0, 'no "Draw from memory" prompt');

    // Edition 2 depth rule (.ai/decisions/chapter-rewrite-brief.md "NO ONE-LINERS"): flag thin
    // concepts and thin printed answers. Warnings for now; becomes an error once every chapter
    // is rewritten (run `node scripts/lint-book.mjs --depth` to see only these).
    const words = (s) => s.replace(/^```[\s\S]*?^```/gm, ' ').split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;
    const sections = text.split(/^(?=##\s+[CQ]\d+[a-z]?[.:)])/m).slice(1);
    for (const s of sections) {
      const head = s.split('\n')[0];
      const bodyText = s.split(/^#{1,2}\s(?!#)/m).slice(0, 2).join('\n');
      const label = s.split('\n').slice(1, 4).join(' ');
      const w = words(bodyText);
      if (/^##\s+C/.test(head)) {
        const min = /★★★/.test(label) ? 350 : 220;
        if (w < min) report('warn', file, 0, `thin concept (${w} words < ${min}): ${head.slice(3, 60)}`);
      } else if (!/`★☆☆/.test(label)) {
        const min = /`★★★/.test(label) ? 180 : 120;
        if (w < min) report('warn', file, 0, `thin answer (${w} words < ${min}): ${head.slice(3, 60)}`);
      }
    }
    if (!/Fun fact:/.test(text)) report('warn', file, 0, 'no "Fun fact:" call-out');
    if (!/Real interview moment:/.test(text)) report('warn', file, 0, 'no "Real interview moment:" call-out');
  }
}

console.log(`\nBook lint: ${errors} error(s), ${warnings} warning(s).`);
process.exitCode = errors ? 1 : 0;

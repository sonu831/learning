#!/usr/bin/env node
/**
 * Builds the print-ready A4 interview readiness book (and the PRD/plan book)
 * from the markdown chapters listed in PARTS / PRD_PARTS.
 *
 * Print features (A4, spiral binding, double-sided):
 *   - Alternating inner (binding) / outer margins via @page :left / :right
 *   - Page numbers on the outer corner, running header with edition/version
 *   - Topic map + table of contents with REAL page numbers
 *   - Back-of-book topic index (every "## C.." / "## Q.." / scenario heading)
 *   - Edition badges: [NEW vX], [UPDATED vX], [OUTDATED vX] and ~~strike~~
 *
 * Page numbers come from a multi-pass build: render PDF -> read it with pdfjs
 * -> find invisible page markers -> re-render with numbers until stable.
 *
 * Usage: npm run build:book   (flags: --skip-archive, --archive-only)
 * Output: book/FullStack-AI-Architect-Atlas.pdf, book/Career-Prep-PRD.pdf
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import hljs from 'highlight.js';
import { Marked } from 'marked';
import { PARTS, PRD_PARTS, VOLUMES, FILE_VOLUME } from './book-parts.mjs';

const ALL_BOOK_FILES = new Set(PARTS.flatMap((p) => p.chapters.map((c) => c.file)));

const ROOT = path.resolve(import.meta.dirname, '..');
const PROFILE = JSON.parse(fs.readFileSync(path.join(ROOT, 'profile/resume-profile.json'), 'utf8'));
const OUT_DIR = path.join(ROOT, 'book');
const ARCHIVE_DIR = path.join(OUT_DIR, 'archive');
const MANIFEST_PATH = path.join(ARCHIVE_DIR, 'manifest.json');
const HTML_OUT = path.join(OUT_DIR, 'FullStack-AI-Architect-Atlas.html');
const PRD_HTML_OUT = path.join(OUT_DIR, 'Career-Prep-PRD.html');
const PRD_PDF_OUT = path.join(OUT_DIR, 'Career-Prep-PRD.pdf');

const CHROME_CANDIDATES = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function escapeCss(str) {
  return String(str).replaceAll('\\', '\\\\').replaceAll('"', '\\"');
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function stripTags(html) {
  return String(html)
    .replace(/<[^>]+>/g, '')
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .trim();
}

/** Invisible text the PDF reader can find to learn which page a spot landed on. */
const marker = (key) => `<span class="pm">@@PM${key.replace('-', 'x')}@@</span>`;

/** Render [NEW vX], [UPDATED vX], [OUTDATED vX] as badges (outside code fences). */
function applyEditionBadges(md) {
  let inFence = false;
  return md
    .split('\n')
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) return line;
      return line.replace(
        /\[(NEW|UPDATED|OUTDATED)(\s+v[\d.]+)?\]/g,
        (_, kind, ver) => `<span class="badge badge-${kind.toLowerCase()}">${kind}${ver ? ` ${ver.trim()}` : ''}</span>`
      );
    })
    .join('\n');
}

// Per-render state (reset for each build pass)
let state = { headingSeq: 0, chapterNo: 0, chapterTitle: '', index: [] };

const INDEXABLE = /^(?:C|Q|S)\d+[a-z]?[.:)]|^Scenario\b|^Drill\b|^Design\b/i;

function indexLabel(text) {
  return text
    .replace(/^(?:C|Q|S)\d+[a-z]?[.:)]\s*/i, '')
    .replace(/^(Scenario|Drill)\s*\d*[.:—-]*\s*/i, '')
    .replace(/[`*_]/g, '')
    .replace(/\s*(★+☆*|☆+).*$/, '')
    .trim();
}

const marked = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    heading({ tokens, depth }) {
      const inner = this.parser.parseInline(tokens);
      const plain = stripTags(inner);
      state.headingSeq += 1;
      // Stable id for "C3." / "Q12." headings (e.g. C9-Q12) so other chapters can deep-link.
      const cq = plain.match(/^([CQ]\d+[a-z]?)[.:)]/);
      let key = cq ? `C${state.chapterNo}-${cq[1]}` : `H${state.headingSeq}`;
      if (state.usedIds.has(key)) key = `H${state.headingSeq}`;
      state.usedIds.add(key);
      let mark = '';
      // In-chapter section ("# Part C — coding questions"): becomes a branch in the contents tree.
      if (depth === 1 && /^Part [A-Z]\b|^Grill drills\b/i.test(plain)) {
        state.tree.push({ key, kind: 'sec', text: plain.replace(/\s+/g, ' ').trim(), chapterNo: state.chapterNo });
        mark = marker(key);
      }
      if (depth === 2 && INDEXABLE.test(plain)) {
        const label = indexLabel(plain);
        if (label.length > 2) {
          state.index.push({ key, label, chapterNo: state.chapterNo, mustKnow: false });
          const num = (plain.match(/^([CQS]\d+[a-z]?)[.:)]/i) || [])[1] || '';
          const text = plain.replace(/^[CQS]\d+[a-z]?[.:)]\s*/i, '').replace(/\s*(★+☆*|☆+).*$/, '').replace(/\s+/g, ' ').trim();
          state.tree.push({ key, kind: 'item', num, text: text.length > 95 ? `${text.slice(0, 92)}…` : text, chapterNo: state.chapterNo });
          mark = marker(key);
        }
      }
      return `<h${depth} id="${key}">${inner}${mark}</h${depth}>\n`;
    },
    code({ text, lang }) {
      const cleanLang = (lang || '').trim().toLowerCase();
      if (cleanLang === 'mermaid') {
        return `<div class="mermaid-box"><div class="mermaid">${escapeHtml(text)}</div></div>`;
      }
      const highlighted =
        cleanLang && hljs.getLanguage(cleanLang)
          ? hljs.highlight(text, { language: cleanLang }).value
          : hljs.highlightAuto(text).value;
      return `<pre class="code-block"><code class="hljs language-${escapeHtml(cleanLang || 'text')}">${highlighted}</code></pre>`;
    },
  },
});

/**
 * Priority tiers so the most-asked questions jump out while skimming:
 *   top  = ★★★ and Asked >= 80/100  -> red TOP badge + thick bar
 *   must = other ★★★               -> MUST badge + bar
 *   should / good                  -> plain
 */
const PRIO_TOP_THRESHOLD = 80;
function prioritize(html) {
  return html.replace(
    /<h([23]) id="([\w-]+)">([\s\S]*?)<\/h\1>\s*<p>(<code>(★★★|★★☆|★☆☆)[^<]*<\/code>[\s\S]*?)<\/p>/g,
    (m, depth, id, inner, labelHtml, stars) => {
      const freq = Number((labelHtml.match(/Asked ~(\d+)/) || [])[1] || 0);
      const tier = stars === '★★★' ? (freq >= PRIO_TOP_THRESHOLD ? 'top' : 'must') : stars === '★★☆' ? 'should' : 'good';
      const entry = state.index.find((e) => e.key === id);
      if (entry) entry.tier = tier;
      const badge =
        tier === 'top'
          ? `<span class="prio prio-top">TOP${freq ? ` ~${freq}/100` : ''}</span>`
          : tier === 'must'
          ? '<span class="prio prio-must">MUST</span>'
          : '';
      const rising = /Trend: rising/i.test(labelHtml) ? '<span class="prio prio-rising">HOT 2027</span>' : '';
      if (entry && rising) entry.rising = true;
      return `<h${depth} id="${id}" class="q-${tier}">${badge}${rising}${inner}</h${depth}>\n<p class="label-line">${labelHtml}</p>`;
    }
  );
}

/** Turn links to other chapter files into in-book jumps (clickable in the PDF and HTML). */
function linkChapters(html, relPath) {
  const baseDir = path.dirname(path.join(ROOT, relPath));
  return html
    .replace(/href="([^"#:]+\.md)(#[^"]*)?"/g, (m, target, hash) => {
      const abs = path.resolve(baseDir, decodeURI(target));
      const key = state.fileToKey?.get(abs);
      if (!key) {
        const rel = path.relative(ROOT, abs);
        const vol = FILE_VOLUME.get(rel);
        if (vol && state.volume && vol !== state.volume) return `href="#" data-vol="${vol}"`;
        return ALL_BOOK_FILES.has(rel) ? 'href="#" data-edition="html"' : m;
      }
      const q = hash && hash.match(/^#([CQ]\d+[a-z]?)$/i);
      return `href="#${q ? `${key}-${q[1].toUpperCase()}` : key}"`;
    })
    // A link whose text is just "p." prints the target's real page number.
    .replace(/<a href="#" data-vol="(\d)">([^<]*)<\/a>/g, (m, vol, text) =>
      text === 'p.' ? `<span class="ref-html">Vol ${vol}</span>` : `${text} <span class="ref-html">Vol ${vol}</span>`)
    .replace(/<a href="#([\w-]*)"( data-edition="html")?>p\.<\/a>/g, (m, id, ext) =>
      ext || !id ? '<span class="ref-html">HTML</span>' : state.noPages ? `<a href="#${id}">open</a>` : `<a href="#${id}">p.${state.pages?.[id] ?? '000'}</a>`);
}

/**
 * Printed volumes (Edition 2): every printed question is printed IN FULL — never shrunk
 * to a one-liner. ★★★ and ★★☆ questions print; ★☆☆ questions live in the full HTML
 * edition only (listed by title at the end of the chapter so nothing is hidden).
 */
/**
 * Print: lift every "> **Answers:** …" blockquote out of the flow and list them in an
 * answer key at the end of the chapter (so the reader tries first, checks later).
 */
function moveAnswersToKey(md) {
  const lines = md.split('\n');
  const out = [];
  const key = [];
  let fence = false;
  let current = '';
  let folded = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    if (!fence) {
      const h = line.match(/^#{2,3}\s+((?:C|Q|S)\d+[a-z]?|Grill\b[^\n]*|Drill\s*\d+)/);
      if (h) current = h[1].replace(/^Grill:?\s*/, 'Grill: ').slice(0, 40);
      // Print: fold a "Quick check:" numbered list into one line (saves ~3 lines per concept)
      const qc = line.match(/^>\s*\*\*(Quick check[^*]*?):?\*\*:?\s*$/);
      if (qc && /^>\s*1[.)]\s/.test(lines[i + 1] || '')) {
        const items = [];
        while (/^>\s*\d+[.)]\s/.test(lines[i + 1] || '')) items.push(lines[++i].replace(/^>\s*\d+[.)]\s*/, ''));
        const nums = ['①', '②', '③', '④', '⑤', '⑥'];
        out.push(`> **${qc[1]}:** ` + items.map((q, k) => `${nums[k] || k + 1 + '.'} ${q}`).join(' &nbsp;') + ' <span class="see-key-inline">→ key</span>');
        folded = true;
        continue;
      }
      if (/^>\s*\*\*Answers?\b[^*]*:\*\*/.test(line)) {
        const block = [];
        while (i < lines.length && /^>/.test(lines[i])) block.push(lines[i++].replace(/^>\s?/, ''));
        i--;
        key.push(`- **${current || 'Check'}:** ` + block.join(' ').replace(/^\*\*Answers?\b[^*]*:\*\*\s*/, ''));
        if (!folded) out.push('<p class="see-key">Answers: answer key at the end of this chapter.</p>');
        folded = false;
        continue;
      }
    }
    out.push(line);
  }
  if (key.length) out.push('', '## Answer key — quick checks', '', '<div class="answer-key">', '', ...key, '', '</div>');
  return out.join('\n');
}

function compactMarkdown(md) {
  const lines = md.split('\n');
  const out = [];
  let fence = false;
  let skipping = false;
  let grills = 0;
  const htmlOnly = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isFence = /^\s*(```|~~~)/.test(line);
    if (!fence && /^#{1,3}\s/.test(line)) {
      skipping = false;
      if (/^###\s+Grill\b/i.test(line) && ++grills > 2) {
        if (grills === 3) out.push('<p class="compact-note">More grill drills: HTML edition.</p>');
        skipping = true;
        continue;
      }
      // Revision tables and the by-chapter bank list live in the HTML edition only.
      if (/^##\s+(Quick revision|\d+\. Should-know and good-to-know)/i.test(line) && !/Answer key/.test(line)) {
        out.push('<p class="compact-note">' + line.replace(/^#+\s*/, '') + ': see the HTML edition.</p>');
        skipping = true;
        continue;
      }
      if (/^##\s+Q\d+[a-z]?[.:)]/.test(line)) {
        const j = lines.findIndex((l, k) => k > i && l.trim());
        if (j > 0 && /^\s*`★☆☆/.test(lines[j])) {
          htmlOnly.push(line.replace(/^##\s+/, ''));
          skipping = true;
          continue;
        }
      }
    }
    if (isFence) fence = !fence;
    if (!skipping) out.push(line);
  }
  if (htmlOnly.length) {
    out.push('', '<p class="compact-note"><strong>More questions (★☆☆, full answers in the HTML edition):</strong> ' +
      htmlOnly.map((q) => escapeHtml(q.replace(/[`*]/g, ''))).join(' · ') + '</p>');
  }
  return out.join('\n');
}

function readChapterAsHtml(relPath) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing chapter file: ${relPath}`);
  }
  const raw = fs.readFileSync(fullPath, 'utf8');
  const ext = path.extname(relPath).toLowerCase();

  if (ext === '.md') {
    const cleaned = raw
      .split('\n')
      .filter((line) => !/^\s*>\s*\*\*(Tracking|Tags):\*\*/.test(line))
      .join('\n');
    const decorated = (html) =>
      html
        .replace(/<blockquote>\s*<p><strong>Fun fact:<\/strong>/g, '<blockquote class="callout callout-fun"><p><strong>Fun fact:</strong>')
        .replace(/<blockquote>\s*<p><strong>Real interview moment:<\/strong>/g, '<blockquote class="callout callout-real"><p><strong>Real interview moment:</strong>')
        .replace(/<blockquote>\s*<p><strong>Say it\b/g, '<blockquote class="callout callout-say"><p><strong>Say it')
        .replace(/<blockquote>\s*<p><strong>Think first:<\/strong>/g, '<blockquote class="callout callout-think"><p><strong>Think first:</strong>')
        .replace(/<blockquote>\s*<p><strong>(Quick check|Predict the output|Spot the bug)([^<]*):<\/strong>/g, '<blockquote class="callout callout-check"><p><strong>$1$2:</strong>')
        .replace(/<blockquote>\s*<p><strong>Draw from memory:<\/strong>/g, '<blockquote class="callout callout-draw"><p><strong>Draw from memory:</strong>')
        // Full HTML edition: answers hidden until clicked
        .replace(/<blockquote>\s*<p><strong>(Answers?)\b([^<]*):<\/strong>([\s\S]*?)<\/blockquote>/g,
          '<details class="answers"><summary>Show answers</summary><p>$3</details>');
    const source = state.compact ? moveAnswersToKey(compactMarkdown(cleaned)) : cleaned;
    const labelLines = cleaned.split('\n').filter((l) => l.includes('★★★ Must-know') && /Asked ~\d+/.test(l));
    const mustKnow = labelLines.length;
    const topCount = labelLines.filter((l) => Number((l.match(/Asked ~(\d+)/) || [])[1]) >= PRIO_TOP_THRESHOLD).length;
    const html = linkChapters(prioritize(decorated(marked.parse(applyEditionBadges(source)))), relPath);
    return { html, mustKnow, topCount };
  }
  const langMap = { '.js': 'javascript', '.ts': 'typescript', '.py': 'python' };
  const lang = langMap[ext] || 'text';
  const lines = raw.split('\n');
  const testStartIdx = lines.findIndex((line) => /^\s*(?:\/\/|#)\s*Self-Tests\b/.test(line));
  const trimmedCode =
    testStartIdx !== -1
      ? `${lines.slice(0, testStartIdx).join('\n').trimEnd()}\n\n${ext === '.py' ? '#' : '//'} [Self-tests omitted — run: npm test]`
      : raw;
  return { html: marked.parse(`\`\`\`${lang}\n${trimmedCode}\n\`\`\``), mustKnow: 0 };
}

// ---------------------------------------------------------------------------
// HTML assembly
// ---------------------------------------------------------------------------
function buildHtml(parts, meta, pages, opts = {}) {
  state = { headingSeq: 0, chapterNo: 0, chapterTitle: '', index: [], tree: [], fileToKey: new Map(), usedIds: new Set(), pages: pages || {}, compact: !!opts.compact, noPages: !!opts.noPages, volume: meta.volume || 0 };
  let seq = 0;
  for (const part of parts) for (const ch of part.chapters) state.fileToKey.set(path.resolve(ROOT, ch.file), `C${++seq}`);
  const pg = (key) => (opts.noPages ? '' : pages && pages[key] ? String(pages[key]) : '000');

  const tocParts = [];
  const mapCards = [];
  const bodyParts = [];
  const chapterList = [];

  parts.forEach((part, partIdx) => {
    const tocItems = [];
    const mapItems = [];
    const chapterHtml = [];
    const partKey = `P${partIdx + 1}`;

    for (const ch of part.chapters) {
      state.chapterNo += 1;
      state.chapterTitle = ch.title;
      const no = state.chapterNo;
      const key = `C${no}`;
      const { html, mustKnow, topCount = 0 } = readChapterAsHtml(ch.file);
      chapterList.push({ no, title: ch.title });
      const mk =
        (topCount ? `<span class="mk mk-top">${topCount} TOP</span>` : '') +
        (mustKnow - topCount ? `<span class="mk">${mustKnow - topCount} MUST</span>` : '');

      const branch = state.tree
        .filter((t) => t.chapterNo === no)
        .map((t) =>
          t.kind === 'sec'
            ? `<li class="tt-sec"><a class="row-link" href="#${t.key}"><span class="toc-title">${escapeHtml(t.text)}</span><span class="toc-dots"></span><span class="toc-pg">${pg(t.key)}</span></a></li>`
            : `<li><a class="row-link" href="#${t.key}"><span class="tt-no">${escapeHtml(t.num)}</span><span class="toc-title">${escapeHtml(t.text)}</span><span class="toc-dots"></span><span class="toc-pg">${pg(t.key)}</span></a></li>`
        )
        .join('');
      tocItems.push(
        `<li class="tt-ch"><a class="row-link" href="#${key}"><span class="toc-no">${no}</span><span class="toc-title">${escapeHtml(ch.title)} ${mk}</span><span class="toc-dots"></span><span class="toc-pg">${pg(key)}</span></a>${branch ? `<ul class="toc-tree">${branch}</ul>` : ''}</li>`
      );
      mapItems.push(
        `<li><a href="#${key}" class="map-link"><span class="map-no">${no}</span> <strong>${escapeHtml(ch.title)}</strong> <span class="map-pg">p.${pg(key)}</span><br/><span class="map-topics">${escapeHtml(ch.topics || '')}</span></a></li>`
      );
      chapterHtml.push(`
        <section class="chapter" id="${key}">
          <div class="chapter-meta"><span>Chapter ${no}${marker(key)}</span><span class="nav-row"><a href="#MAP">Map</a> · <a href="#TOC">Contents</a> · <a href="#IX">Index</a></span><span>${escapeHtml(part.short || part.partTitle)}</span></div>
          ${html}
        </section>`);
    }

    tocParts.push(`<div class="toc-part"><h3>${escapeHtml(part.partTitle)} <span class="toc-pg-part">${pg(partKey)}</span></h3><ul>${tocItems.join('')}</ul></div>`);
    mapCards.push(`<div class="map-card map-c${(partIdx % 7) + 1}"><h3>${escapeHtml(part.partTitle)}</h3><ul>${mapItems.join('')}</ul></div>`);
    bodyParts.push(`
      <div class="part-divider" id="${partKey}">
        <div class="part-kicker">${escapeHtml(meta.kicker)}${marker(partKey)}</div>
        <h1>${escapeHtml(part.partTitle)}</h1>
      </div>
      ${chapterHtml.join('\n')}`);
  });

  // Back-of-book index (alphabetical, grouped by first letter)
  const entries = [...state.index].sort((a, b) =>
    a.label.replace(/^[^A-Za-z0-9]+/, '').localeCompare(b.label.replace(/^[^A-Za-z0-9]+/, ''), 'en', { sensitivity: 'base' })
  );
  const groups = new Map();
  for (const e of entries) {
    const letter = (e.label.replace(/^[^A-Za-z0-9]+/, '')[0] || '#').toUpperCase();
    const g = /[A-Z]/.test(letter) ? letter : '#';
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(e);
  }
  const indexHtml = [...groups.entries()]
    .map(
      ([letter, list]) =>
        `<div class="ix-group"><div class="ix-letter">${letter}</div>${list
          .map((e) => `<a class="ix-row ix-${e.tier || 'none'}" href="#${e.key}"><span class="ix-label">${e.tier === 'top' ? '★ ' : ''}${escapeHtml(e.label)}${e.rising ? ' ↑' : ''}</span><span class="ix-dots"></span><span class="ix-pg">${pg(e.key)}</span></a>`)
          .join('')}</div>`
    )
    .join('');

  const now = new Date();
  const builtOn = `${now.toISOString().slice(0, 10)}`;
  const hljsCssPath = path.join(ROOT, 'node_modules/highlight.js/styles/github.min.css');
  const hljsCss = fs.existsSync(hljsCssPath) ? fs.readFileSync(hljsCssPath, 'utf8') : '';
  const mermaidPath = path.join(ROOT, 'node_modules/mermaid/dist/mermaid.min.js');
  const mermaidJs = fs.existsSync(mermaidPath) ? fs.readFileSync(mermaidPath, 'utf8') : '';
  const headerText = `${meta.runningTitle} • Edition ${PROFILE.edition ?? 1} • ${PROFILE.version}`;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(meta.plainTitle)}</title>
<style>
${hljsCss}
/* ---------- A4, spiral binding, double-sided ---------- */
@page {
  size: A4;
  margin: 11mm 10mm 11mm 10mm;
  @bottom-center { content: ""; }
}
@page :right {
  margin-left: 16mm; margin-right: 10mm;
  @top-right { content: "${escapeCss(headerText)}"; font: 700 7.8pt -apple-system, "Segoe UI", sans-serif; color: #111827; }
  @bottom-right { content: counter(page); font: 800 10pt -apple-system, "Segoe UI", sans-serif; color: #000; }
}
@page :left {
  margin-left: 10mm; margin-right: 16mm;
  @top-left { content: "${escapeCss(headerText)}"; font: 700 7.8pt -apple-system, "Segoe UI", sans-serif; color: #111827; }
  @bottom-left { content: counter(page); font: 800 10pt -apple-system, "Segoe UI", sans-serif; color: #000; }
}
@page :first {
  @top-right { content: ""; } @bottom-right { content: ""; }
  @top-left { content: ""; } @bottom-left { content: ""; }
}
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Helvetica, Arial, sans-serif;
  color: #111827; font-size: 9.2pt; line-height: 1.32; margin: 0; padding: 0;
  orphans: 3; widows: 3;
}
.pm { color: #ffffff; font-size: 1px; line-height: 0; letter-spacing: 0; }

/* ---------- Cover ---------- */
.cover { page-break-after: always; padding: 30mm 4mm 0; border-top: 6px solid #1d4ed8; }
.cover-badge { display: inline-block; border: 1px solid #1d4ed8; color: #1d4ed8; padding: 3px 10px;
  border-radius: 999px; font-size: 8.5pt; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; }
.cover h1 { font-size: 26pt; line-height: 1.15; margin: 14px 0 8px; color: #0f172a; border: none; }
.cover-sub { font-size: 12pt; color: #334155; margin-bottom: 18px; }
.cover-card { border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 14px; font-size: 9.6pt; }
.cover-card p { margin: 4px 0; }

/* ---------- Topic map ---------- */
.map { page-break-after: always; }
.map h2, .toc h2, .index h2 { font-size: 16pt; border-bottom: 2px solid #1d4ed8; padding-bottom: 4px; margin: 0 0 8px; }
.map-intro { font-size: 9.4pt; color: #334155; margin-bottom: 8px; }
.map-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.map-card { border: 1.5px solid #94a3b8; border-left-width: 5px; border-radius: 6px; padding: 5px 8px; break-inside: avoid; }
.map-card h3 { margin: 0 0 3px; font-size: 9.6pt; color: #0f172a; }
.map-card ul { list-style: none; margin: 0; padding: 0; }
.map-card li { font-size: 8.3pt; padding: 1.5px 0; border-top: 1px dotted #e2e8f0; line-height: 1.3; }
.map-no { display: inline-block; min-width: 16px; font-weight: 700; color: #1d4ed8; }
.map-pg { float: right; font-weight: 700; }
.map-topics { color: #475569; font-size: 7.8pt; padding-left: 16px; }
.map-c1 { border-left-color: #64748b; } .map-c2 { border-left-color: #0891b2; } .map-c3 { border-left-color: #7c3aed; }
.map-c4 { border-left-color: #059669; } .map-c5 { border-left-color: #d97706; } .map-c6 { border-left-color: #dc2626; }
.map-c7 { border-left-color: #2563eb; }
.map-card.map-c3 { grid-column: span 2; }

/* ---------- Contents ---------- */
.toc { page-break-after: always; }
.toc-part { margin-bottom: 7px; break-inside: avoid; }
.toc-part h3 { font-size: 10.2pt; color: #1e3a8a; margin: 6px 0 2px; display: flex; justify-content: space-between; }
.toc-part ul { list-style: none; padding: 0; margin: 0; }
.toc-part li { display: flex; align-items: baseline; gap: 4px; font-size: 9.6pt; padding: 1.5px 0; }
.toc-no { min-width: 20px; font-weight: 700; color: #1d4ed8; }
.toc-dots, .ix-dots { flex: 1; border-bottom: 1px dotted #94a3b8; transform: translateY(-3px); }
.toc-pg { font-weight: 700; min-width: 24px; text-align: right; }
.toc-part li.tt-ch { display: block; }
.toc-part li.tt-ch > a { display: flex; align-items: baseline; gap: 4px; font-weight: 700; }
.toc-tree { list-style: none; padding: 0 0 4px 20px !important; margin: 0; columns: 2; column-gap: 14px; }
.toc-tree li { display: flex !important; align-items: baseline; gap: 3px; font-size: 7.9pt !important; padding: 0.6px 0 !important; break-inside: avoid; color: #111827; }
.toc-tree li a { display: flex; align-items: baseline; gap: 3px; width: 100%; color: inherit; text-decoration: none; }
.toc-tree li.tt-sec { font-weight: 700; color: #1e3a8a; padding-top: 3px !important; }
.toc-tree .toc-title { overflow: hidden; min-width: 0; flex: 0 1 auto; }
.toc-tree .toc-dots { min-width: 6px; }
.toc-tree .toc-pg { font-weight: 600; min-width: 22px; flex-shrink: 0; padding-right: 2px; }
.tt-no { min-width: 26px; font-weight: 700; color: #1d4ed8; }
.toc-part { break-inside: auto !important; }
.mk-top { background: #991b1b; color: #fff !important; border-color: #991b1b !important; }
.mk { font-size: 7pt; font-weight: 700; color: #92400e; border: 1px solid #d97706; border-radius: 3px; padding: 0 3px; margin-left: 3px; white-space: nowrap; }

/* ---------- Parts & chapters ---------- */
.part-divider { margin-top: 12px; border: 2px solid #0f172a; break-after: avoid; border-radius: 6px; padding: 10px 14px; margin-bottom: 10px; }
.part-kicker { font-size: 8pt; text-transform: uppercase; letter-spacing: .06em; color: #475569; margin-bottom: 2px; }
.part-divider h1 { margin: 0; font-size: 16pt; border: none; }
.chapter { padding-bottom: 6px; }
.chapter + .chapter { margin-top: 10px; border-top: 2px solid #0f172a; padding-top: 4px; }
.compact-note { font-size: 7.6pt; color: #64748b; margin: 0 0 4px; }
.ref-html { font-size: 7.6pt; color: #64748b; }
.chapter-meta { display: flex; justify-content: space-between; font-size: 8pt; color: #475569;
  border-bottom: 1px solid #cbd5e1; padding: 1px 0 3px; margin-bottom: 6px; font-weight: 600; }

h1, h2, h3, h4 { color: #0f172a; break-after: avoid; page-break-after: avoid; }
h1 { font-size: 15.5pt; margin: 6px 0 6px; }
h2 { font-size: 11.6pt; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; margin: 10px 0 4px; }
h3 { font-size: 11pt; color: #1e3a8a; margin: 10px 0 4px; }
h4 { font-size: 10.4pt; margin: 8px 0 3px; }
p, ul, ol { margin: 4px 0; }
ul, ol { padding-left: 18px; }
li { margin: 1.5px 0; }
blockquote { margin: 4px 0; padding: 3px 9px; border-left: 3px solid #2563eb; background: #f8fafc; color: #1f2937; break-inside: avoid; }
table { width: 100%; border-collapse: collapse; margin: 6px 0; font-size: 9pt; }
tr { break-inside: avoid; }
th, td { border: 1px solid #94a3b8; padding: 3px 5px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
th { background: #f1f5f9; font-weight: 700; }
code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 8.8pt; background: #f1f5f9; padding: 0 3px; border-radius: 3px; }
pre.code-block { border: 1px solid #cbd5e1; border-radius: 5px; padding: 6px 8px; margin: 6px 0; background: #f8fafc;
  white-space: pre-wrap; overflow-wrap: anywhere; font-size: 7.6pt; line-height: 1.28; }
pre.code-block code { background: transparent; padding: 0; font-size: inherit; }
.mermaid-box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 4px; margin: 5px 0; break-inside: avoid; text-align: center; }
.mermaid svg { max-width: 100%; height: auto; }
.callout { border-left-width: 5px; border-radius: 4px; }
.callout-fun { border: 1.5px dashed #7c3aed; border-left: 5px solid #7c3aed; background: #faf5ff; }
.callout-real { border: 1.5px solid #0891b2; border-left: 5px double #0891b2; background: #ecfeff; }
.callout-say { border: 1px solid #94a3b8; border-left: 5px solid #1d4ed8; background: #f8fafc; }
.callout-think { border: 1.5px solid #d97706; border-left: 5px solid #d97706; background: #fffbeb; font-size: 8.8pt; padding: 2px 8px; }
.callout-think strong:first-child::before { content: "? "; font-weight: 900; }
.callout-check { border: 1.5px solid #059669; border-left: 5px solid #059669; background: #f0fdf4; font-size: 8.8pt; padding: 2px 8px; }
.callout-draw { border: 1.5px dashed #0f172a; border-left: 5px solid #0f172a; background: #fff; }
.see-key { font-size: 7.4pt; color: #64748b; margin: -2px 0 4px; font-style: italic; }
.see-key-inline { font-size: 7pt; color: #059669; font-style: italic; white-space: nowrap; }
.answer-key { column-count: 3; column-gap: 5mm; font-size: 7.4pt; line-height: 1.3; border-top: 1px solid #cbd5e1; padding-top: 3px; }
.answer-key li { break-inside: avoid; }
details.answers { border: 1px solid #059669; border-radius: 4px; padding: 3px 8px; margin: 4px 0; font-size: 9pt; }
details.answers summary { cursor: pointer; color: #047857; font-weight: 700; }
del { color: #b91c1c; text-decoration: line-through; text-decoration-thickness: 1.5px; }
.badge { display: inline-block; font-size: 7.4pt; font-weight: 800; letter-spacing: .04em; padding: 0 4px; border-radius: 3px; border: 1.5px solid; vertical-align: middle; }
.badge-new { color: #065f46; border-color: #059669; background: #ecfdf5; }
.badge-updated { color: #92400e; border-color: #d97706; background: #fffbeb; }
.badge-outdated { color: #374151; border-color: #6b7280; background: #f3f4f6; text-decoration: line-through; }
a { color: #1d4ed8; text-decoration: none; }
a.row-link { display: flex; align-items: baseline; gap: 4px; width: 100%; color: inherit; }
a.map-link, a.ix-row { color: inherit; }
.nav-row a { color: #475569; }

/* ---------- Interactive layer (screen only; never printed) ---------- */
@media print { .screen-only { display: none !important; } }
@media screen {
  body { max-width: 900px; margin: 0 auto; padding: 56px 24px 80px 300px; background: #fff; }
  .cover, .map, .toc, .part-divider, .chapter, .index { max-width: 860px; }
  .chapter + .chapter, .part-divider { border-top: 3px solid #e2e8f0; margin-top: 28px; padding-top: 10px; }
  .atl-bar { position: fixed; top: 0; left: 0; right: 0; z-index: 20; display: flex; gap: 8px; align-items: center;
    padding: 8px 14px; background: #0f172a; color: #fff; font-size: 13px; }
  .atl-bar input { flex: 0 1 320px; padding: 5px 8px; border-radius: 4px; border: 0; font-size: 13px; }
  .atl-bar button { padding: 5px 10px; border-radius: 4px; border: 1px solid #64748b; background: #1e293b; color: #fff; cursor: pointer; }
  .atl-bar button.on { background: #991b1b; border-color: #991b1b; }
  .atl-bar .atl-count { margin-left: auto; opacity: .8; }
  .atl-side { position: fixed; top: 44px; left: 0; bottom: 0; width: 280px; overflow: auto; padding: 10px 12px;
    border-right: 1px solid #e2e8f0; background: #f8fafc; font-size: 12.5px; }
  .atl-side a { display: block; padding: 3px 4px; color: #0f172a; border-radius: 3px; }
  .atl-side a:hover { background: #e2e8f0; }
  .atl-side .atl-part { margin-top: 8px; font-weight: 800; color: #1e3a8a; font-size: 11.5px; text-transform: uppercase; }
  .atl-results { position: fixed; top: 44px; left: 300px; z-index: 30; width: 560px; max-height: 70vh; overflow: auto;
    background: #fff; border: 1px solid #94a3b8; border-radius: 6px; box-shadow: 0 8px 24px rgba(0,0,0,.18); display: none; }
  .atl-results a { display: block; padding: 6px 10px; border-bottom: 1px solid #f1f5f9; color: #0f172a; font-size: 13px; }
  .atl-results a small { color: #64748b; }
  .atl-hidden { display: none !important; }
  .mermaid-box { cursor: zoom-in; }
  .mermaid-box.zoom { position: fixed; inset: 50px 20px 20px 20px; z-index: 40; background: #fff; overflow: auto; cursor: zoom-out; }
  .mermaid-box.zoom { text-align: left; }
  .mermaid-box.zoom svg { max-height: none !important; max-width: none !important; height: auto !important;
    width: calc(100% * var(--z, 1)) !important; }
  .mermaid-box.zoom::before { content: "Zoom: wheel or + / -   ·   drag to pan   ·   click or Esc to close";
    position: sticky; top: 0; display: block; background: #0f172a; color: #fff; font: 12px sans-serif; padding: 4px 8px; }
  .pm { display: none; }
  .practice .callout-say:not(.shown) { filter: blur(5px); cursor: pointer; user-select: none; }
  .practice .callout-say:not(.shown)::after { content: "Answer aloud first, then click to reveal"; display: block; filter: none; }
}

/* ---------- Index ---------- */
.index { page-break-before: always; }
.index-intro { font-size: 9pt; color: #334155; margin-bottom: 6px; }
.index-cols { column-count: 3; column-gap: 5mm; font-size: 7.4pt; }
.ix-group { break-inside: avoid-column; margin-bottom: 4px; }
.ix-letter { font-weight: 800; font-size: 10pt; color: #1d4ed8; border-bottom: 1px solid #cbd5e1; margin: 4px 0 2px; }
.ix-row { display: flex; align-items: baseline; gap: 3px; line-height: 1.32; break-inside: avoid; }
.ix-label { max-width: 82%; }
.ix-pg { font-weight: 700; }
.ix-top .ix-label { font-weight: 800; }
.ix-must .ix-label { font-weight: 600; }

/* ---------- Priority (skim path) ---------- */
.prio { display: inline-block; font-size: 7.6pt; font-weight: 800; letter-spacing: .04em; padding: 1px 5px;
  border-radius: 3px; margin-right: 6px; vertical-align: 2px; }
.prio-top { background: #991b1b; color: #ffffff; }
.prio-must { border: 1.5px solid #b45309; color: #92400e; }
.prio-rising { border: 1.5px dashed #1d4ed8; color: #1d4ed8; }
h2.q-top, h3.q-top { border-left: 6px solid #991b1b; padding-left: 7px; background: #fef2f2; }
h2.q-must, h3.q-must { border-left: 4px solid #d97706; padding-left: 7px; }
.label-line { margin: 1px 0 5px; }
.label-line code { background: none; padding: 0; font-size: 8pt; color: #475569; }

/* ---------- Print strength (Edition 2): crisp, dark, readable on paper ----------
   No faded greys, no tiny text: body text is pure black, secondary text is near-black,
   code and notes are at least 8.4pt, borders and diagram lines are dark. */
body { color: #000; font-size: 9.8pt; line-height: 1.42; font-weight: 400; }
p, li, td, th, blockquote { color: #000; }
h1, h2, h4 { color: #000; font-weight: 800; }
h2 { border-bottom: 1.5px solid #1e293b; }
h3 { color: #1e3a8a; font-weight: 800; }
strong, b { color: #000; font-weight: 750; }
.cover-sub, .map-intro, .map-topics, .part-kicker, .chapter-meta, .label-line code { color: #1f2937; }
.compact-note, .ref-html, .see-key { color: #1f2937; font-size: 8.4pt; }
.see-key-inline { color: #065f46; font-size: 8pt; }
.answer-key { font-size: 8.4pt; line-height: 1.38; color: #000; border-top: 1.5px solid #1e293b; }
.map-topics { font-size: 8.4pt; }
.map-card li { font-size: 9pt; border-top: 1px dotted #64748b; }
table { font-size: 9.4pt; }
th, td { border: 1px solid #334155 !important; color: #000; }
th { background: #e2e8f0; color: #000; }
code { font-size: 9pt; background: #eef2f7; color: #000; }
pre.code-block { font-size: 8.6pt !important; line-height: 1.36 !important; background: #f8fafc !important;
  border: 1px solid #334155 !important; color: #000; }
.hljs { color: #000 !important; }
.hljs-comment, .hljs-quote { color: #374151 !important; font-style: italic; }
.hljs-keyword, .hljs-selector-tag { color: #9f1239 !important; font-weight: 700; }
.hljs-string, .hljs-attr { color: #065f46 !important; }
.hljs-title, .hljs-title.function_, .hljs-function { color: #1e3a8a !important; font-weight: 700; }
.hljs-number, .hljs-literal { color: #7c2d12 !important; }
blockquote { border-left: 4px solid #1d4ed8; background: #f8fafc; color: #000; }
.callout-think, .callout-check { font-size: 9.4pt; color: #000; }
.callout-think { border-color: #b45309; border-left-color: #b45309; }
.callout-check { border-color: #047857; border-left-color: #047857; }
.mermaid-box { border: 1.2px solid #334155; }
.mermaid svg text, .mermaid svg .nodeLabel, .mermaid svg .edgeLabel, .mermaid svg tspan { fill: #1f2937 !important; color: #1f2937 !important; font-weight: 400 !important; stroke: none !important; }
.mermaid svg text.sequenceNumber, .mermaid svg .sequenceNumber { fill: #ffffff !important; font-weight: 600 !important; font-size: 10px !important; }
.mermaid svg circle.sequenceNumber, .mermaid svg [id$="sequencenumber"] circle { fill: #334155 !important; }
.mermaid svg .node rect, .mermaid svg .node polygon, .mermaid svg .node circle, .mermaid svg .actor { stroke: #334155 !important; stroke-width: 1px !important; }
.mermaid svg .flowchart-link, .mermaid svg path.path, .mermaid svg .messageLine0, .mermaid svg .messageLine1 { stroke: #334155 !important; stroke-width: 1.2px !important; }
.mermaid svg marker path, .mermaid svg .arrowheadPath { fill: #111827 !important; stroke: #111827 !important; }
@media print { * { text-shadow: none !important; filter: none !important; opacity: 1 !important; } }
</style>
</head>
<body>
<section class="cover">
  <span class="cover-badge">${escapeHtml(meta.badge)}</span>
  <h1>${meta.title}</h1>
  <div class="cover-sub">${escapeHtml(meta.subtitle)}</div>
  <div class="cover-card">
    <p><strong>Owner:</strong> ${escapeHtml(PROFILE.candidate.name)} — ${escapeHtml(PROFILE.candidate.headline)} (${escapeHtml(PROFILE.candidate.experienceSummary)})</p>
    <p><strong>Target roles:</strong> ${escapeHtml(PROFILE.candidate.targetRoles.join(' · '))}</p>
    <p><strong>Target markets:</strong> ${escapeHtml((PROFILE.candidate.targetMarkets || []).join(' · '))}</p>
    <p><strong>Edition:</strong> ${PROFILE.edition ?? 1} &bull; <strong>Version:</strong> <code>${escapeHtml(PROFILE.version)}</code> &bull; <strong>Built:</strong> ${builtOn}</p>
    <p><strong>Contents:</strong> ${chapterList.length} chapters in ${parts.length} parts &bull; topic map, page-numbered contents and topic index included</p>
    <p><strong>Print:</strong> A4, double-sided, spiral-bound (binding edge alternates left/right)</p>
    <p><strong>Skim path:</strong> <span class="prio prio-top">TOP</span> = asked in ~80+ of 100 interviews · <span class="prio prio-must">MUST</span> = other must-know. Short on time? Read only these.</p>
    <p><strong>Edition:</strong> ${state.compact ? `Printed <em>Volume ${meta.volume} of ${VOLUMES.length}</em> — every ★★★ and ★★☆ question with its full answer; ★☆☆ questions are listed at chapter end and answered in the HTML edition (<code>book/FullStack-AI-Architect-Atlas.html</code>). Links marked <em>Vol N</em> point to another volume.` : escapeHtml(meta.edition || 'Full edition')}</p>
    <p><strong>Interactive:</strong> Topic Map, Contents, Index and chapter links are clickable. The HTML edition adds search, the TOP-only filter and diagram zoom.</p>
  </div>
</section>

<section class="map" id="MAP">
  <h2>Topic Map</h2>
  <div class="map-intro">${escapeHtml(meta.mapIntro || 'The whole book on one page. Numbers on the left are chapters; p. is the page.')}</div>
  <div class="map-grid">${mapCards.join('')}</div>
</section>

<section class="toc" id="TOC">
  <h2>Contents — complete tree (chapter → part → every concept and question)</h2>
  ${tocParts.join('\n')}
  <div class="toc-part"><h3><a href="#IX" class="row-link">Topic Index <span class="toc-pg-part">${pg('IX')}</span></a></h3></div>
</section>

${bodyParts.join('\n')}

<section class="index" id="IX">
  <h2>Topic Index${marker('IX')}</h2>
  <div class="index-intro">Every concept (C), interview question (Q) and scenario in the book, A–Z, with its page number. <strong>★ bold</strong> = TOP priority (asked in ~80+ of 100 interviews); <strong>bold</strong> = must-know. ↑ = HOT for 2027 (asked more and more since 2025).</div>
  <div class="index-cols">${indexHtml}</div>
</section>

<script>${mermaidJs}</script>
<script>
(function () {
  // Builds a screen-only toolbar + sidebar. Nothing changes in the printed PDF.
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const bar = el('div', 'atl-bar screen-only');
  const input = el('input'); input.placeholder = 'Search questions & concepts…  ( / )';
  const modes = [['all', 'All'], ['must', 'MUST + TOP'], ['top', 'TOP only']];
  const practice = el('button', '', 'Practice mode');
  practice.title = 'Hide every Say-it answer until you click it — answer aloud first';
  practice.addEventListener('click', () => {
    document.body.classList.toggle('practice');
    practice.classList.toggle('on', document.body.classList.contains('practice'));
    document.querySelectorAll('.callout-say.shown').forEach((n) => n.classList.remove('shown'));
  });
  document.addEventListener('click', (e) => {
    const say = e.target.closest('.practice .callout-say');
    if (say) say.classList.add('shown');
  });
  const btns = modes.map(([m, label]) => { const b = el('button', m === 'all' ? 'on' : '', label); b.dataset.mode = m; return b; });
  const count = el('span', 'atl-count');
  bar.append(input, ...btns, practice, count);
  const results = el('div', 'atl-results screen-only');
  const side = el('nav', 'atl-side screen-only');
  side.append(Object.assign(el('a', '', '🗺 Topic Map'), { href: '#MAP' }), Object.assign(el('a', '', '📑 Contents'), { href: '#TOC' }));
  document.querySelectorAll('.part-divider, .chapter').forEach((sec) => {
    if (sec.classList.contains('part-divider')) { side.append(el('div', 'atl-part', sec.querySelector('h1').textContent)); return; }
    const h = sec.querySelector('h1'); const no = sec.querySelector('.chapter-meta span').textContent.replace(/@@.*@@/, '');
    side.append(Object.assign(el('a', '', no.replace('Chapter ', '') + '. ' + (h ? h.textContent : '')), { href: '#' + sec.id }));
  });
  side.append(Object.assign(el('a', '', '🔎 Topic Index'), { href: '#IX' }));
  document.body.prepend(bar, side, results);

  const heads = [...document.querySelectorAll('.chapter h2[id], .chapter h3[id]')].map((h) => ({
    h, text: h.textContent.replace(/@@PM\w+@@/g, '').trim(),
    tier: (h.className.match(/q-(\w+)/) || [])[1] || 'none',
    ch: h.closest('.chapter').querySelector('h1')?.textContent || '',
  }));

  function setMode(mode) {
    btns.forEach((b) => b.classList.toggle('on', b.dataset.mode === mode));
    let shown = 0;
    document.querySelectorAll('.chapter').forEach((sec) => {
      let tier = 'intro';
      [...sec.children].forEach((node) => {
        if (node.tagName === 'H2') tier = (node.className.match(/q-(\w+)/) || [])[1] || 'none';
        const keep = mode === 'all' || node.tagName === 'H1' || node.classList.contains('chapter-meta') ||
          tier === 'top' || (mode === 'must' && tier === 'must');
        node.classList.toggle('atl-hidden', !keep);
        if (keep && node.tagName === 'H2' && tier !== 'none') shown++;
      });
    });
    count.textContent = mode === 'all' ? heads.filter((x) => x.tier === 'top').length + ' TOP · ' +
      heads.filter((x) => x.tier === 'must').length + ' MUST' : shown + ' questions shown';
  }
  btns.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  setMode('all');

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) { results.style.display = 'none'; return; }
    const hits = heads.filter((x) => x.text.toLowerCase().includes(q))
      .sort((a, b) => ['top', 'must', 'should', 'good', 'none'].indexOf(a.tier) - ['top', 'must', 'should', 'good', 'none'].indexOf(b.tier))
      .slice(0, 40);
    results.innerHTML = hits.map((x) => '<a href="#' + x.h.id + '">' + (x.tier === 'top' ? '<b style="color:#991b1b">TOP</b> ' : x.tier === 'must' ? '<b style="color:#b45309">MUST</b> ' : '') +
      x.text.replace(/^(TOP ~\d+\/100|MUST)/, '') + '<br><small>' + x.ch + '</small></a>').join('') || '<a>No match</a>';
    results.style.display = 'block';
  });
  results.addEventListener('click', () => { results.style.display = 'none'; setMode('all'); });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== input) { e.preventDefault(); input.focus(); }
    if (e.key === 'Escape') { results.style.display = 'none'; document.querySelector('.mermaid-box.zoom')?.classList.remove('zoom'); }
  });
  let drag = null, moved = false;
  const zoomBy = (box, f) => { const z = Math.min(6, Math.max(1, (parseFloat(box.style.getPropertyValue('--z')) || 1) * f)); box.style.setProperty('--z', z); };
  document.addEventListener('click', (e) => {
    const box = e.target.closest('.mermaid-box');
    if (!box || e.target.closest('a') || moved) { moved = false; return; }
    box.classList.toggle('zoom');
    box.style.setProperty('--z', 1);
  });
  document.addEventListener('wheel', (e) => {
    const box = e.target.closest('.mermaid-box.zoom');
    if (!box) return;
    e.preventDefault();
    zoomBy(box, e.deltaY < 0 ? 1.15 : 1 / 1.15);
  }, { passive: false });
  document.addEventListener('keydown', (e) => {
    const box = document.querySelector('.mermaid-box.zoom');
    if (box && (e.key === '+' || e.key === '=')) zoomBy(box, 1.25);
    if (box && e.key === '-') zoomBy(box, 0.8);
  });
  document.addEventListener('mousedown', (e) => {
    const box = e.target.closest('.mermaid-box.zoom');
    if (box) drag = { box, x: e.clientX, y: e.clientY, l: box.scrollLeft, t: box.scrollTop };
    moved = false;
  });
  document.addEventListener('mousemove', (e) => {
    if (!drag) return;
    if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 4) moved = true;
    drag.box.scrollLeft = drag.l - (e.clientX - drag.x);
    drag.box.scrollTop = drag.t - (e.clientY - drag.y);
  });
  document.addEventListener('mouseup', () => { drag = null; });
})();
</script>
<script>
  if (window.mermaid) {
    window.mermaid.initialize({ startOnLoad: false, theme: 'base', securityLevel: 'loose',
      themeVariables: { fontSize: '12px', fontFamily: 'Helvetica, Arial, sans-serif',
        primaryColor: '#dbeafe', primaryBorderColor: '#1e3a8a', primaryTextColor: '#000000',
        secondaryColor: '#dcfce7', secondaryBorderColor: '#065f46', secondaryTextColor: '#000000',
        tertiaryColor: '#fef3c7', tertiaryBorderColor: '#92400e', tertiaryTextColor: '#000000',
        lineColor: '#111827', textColor: '#000000', edgeLabelBackground: '#ffffff',
        clusterBkg: '#f1f5f9', clusterBorder: '#334155', titleColor: '#000000',
        actorBkg: '#dbeafe', actorBorder: '#1e3a8a', actorTextColor: '#000000', signalColor: '#111827',
        signalTextColor: '#000000', noteBkgColor: '#fef9c3', noteTextColor: '#000000', noteBorderColor: '#92400e' }, flowchart: { htmlLabels: false, useMaxWidth: true, nodeSpacing: 24, rankSpacing: 28, padding: 5, wrappingWidth: 170 }, sequence: { useMaxWidth: true, mirrorActors: false, actorMargin: 40, messageMargin: 18, boxMargin: 6, height: 34, width: 120, noteMargin: 6, bottomMarginAdj: 2 } });
    // Fit every diagram to the A4 text block (~180 mm wide, up to ~120 mm tall — about half a page,
    // so architecture and flow diagrams stay readable); for flowcharts, try both directions
    // and keep the one with the bigger text.
    const MAX_W = 180, MAX_H = 110, PX = 0.2646; // mm per CSS px
    const scaleOf = (svg) => {
      const vb = svg.viewBox && svg.viewBox.baseVal;
      if (!vb || !vb.width) return { s: 0 };
      // cap 0.95: mermaid text is 12px (~9pt) at scale 1, so small diagrams never balloon
      const s = Math.min(MAX_W / (vb.width * PX), MAX_H / (vb.height * PX), 0.95);
      return { s, w: vb.width * PX * s, h: vb.height * PX * s };
    };
    const fit = (svg) => {
      const { w } = scaleOf(svg);
      if (!w) return;
      svg.style.width = w.toFixed(1) + 'mm';
      svg.style.maxWidth = '100%';
      svg.style.height = 'auto';
      svg.style.maxHeight = 'none';
    };
    (async () => {
      const els = [...document.querySelectorAll('.mermaid')];
      els.forEach((el) => { el.dataset.src = el.textContent; });
      await window.mermaid.run({ nodes: els, suppressErrors: true });
      let n = 0;
      for (const el of els) {
        const svg = el.querySelector('svg');
        if (!svg) continue;
        const src = el.dataset.src;
        const m = src.match(/^(\\s*(?:flowchart|graph)\\s+)(TD|TB|LR|RL)\\b/);
        if (m) {
          const flip = src.replace(m[0], m[1] + (/T[DB]/.test(m[2]) ? 'LR' : 'TD'));
          try {
            const { svg: alt } = await window.mermaid.render('mmalt' + n++, flip);
            const tmp = document.createElement('div');
            tmp.innerHTML = alt;
            const altSvg = tmp.querySelector('svg');
            el.dataset.fit = scaleOf(svg).s.toFixed(2) + '/' + (altSvg ? scaleOf(altSvg).s.toFixed(2) : 'none');
            const a = altSvg ? scaleOf(altSvg) : { s: 0 }, b = scaleOf(svg);
            // Save paper: keep the layout (top-down or left-right) that is SHORTER on the page,
            // as long as its text stays readable (scale >= 0.62, i.e. >= ~7.5pt).
            // If both are readable, the shorter one wins; if only one is, keep that one.
            const ok = (x) => x.s >= 0.62;
            const useAlt = ok(a) && ok(b) ? a.h < b.h * 0.92 : ok(a) && !ok(b) ? true : a.s > b.s * 1.15;
            if (useAlt) el.replaceChildren(altSvg);
          } catch (e) { el.dataset.fit = 'err:' + String(e && e.message).slice(0, 60); }
        }
        fit(el.querySelector('svg'));
      }
      document.body.dataset.diagrams = 'ready';
    })();
  }
</script>
</body>
</html>`;
  return { html, index: state.index, chapterCount: chapterList.length };
}

// ---------------------------------------------------------------------------
// PDF rendering + page-number discovery
// ---------------------------------------------------------------------------
function findChrome() {
  return CHROME_CANDIDATES.find((p) => fs.existsSync(p)) || null;
}

function printPdf(chromePath, htmlPath, pdfPath) {
  execFileSync(
    chromePath,
    [
      '--headless',
      '--disable-gpu',
      '--no-pdf-header-footer',
      '--run-all-compositor-stages-before-draw',
      '--virtual-time-budget=60000',
      `--print-to-pdf=${pdfPath}`,
      pathToFileURL(htmlPath).href,
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );
}

async function readPdfPages(pdfPath) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const data = new Uint8Array(fs.readFileSync(pdfPath));
  const doc = await pdfjs.getDocument({ data, useSystemFonts: true, isEvalSupported: false, verbosity: 0 }).promise;
  const pages = {};
  const mermaidErrors = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items.map((it) => it.str).join('');
    for (const m of text.matchAll(/@@PM([A-Za-z0-9]+)@@/g)) {
      const key = m[1].replace(/^(C\d+)x/, '$1-');
      if (!pages[key]) pages[key] = i;
    }
    if (/Syntax error in text|Parse error on line/i.test(text)) mermaidErrors.push(i);
  }
  return { pages, numPages: doc.numPages, mermaidErrors };
}

async function compileDocument(parts, htmlOut, pdfOut, meta, chromePath, skipArchive, opts = {}) {
  if (!skipArchive) archivePreviousPdf(pdfOut, PROFILE.version);

  let pages = null;
  let result;
  let info = { numPages: 0, mermaidErrors: [] };
  for (let pass = 1; pass <= 4; pass++) {
    result = buildHtml(opts.printParts || parts, meta, pages, { compact: !!opts.printParts });
    fs.writeFileSync(opts.printHtml || htmlOut, result.html, 'utf8');
    if (!chromePath) break;
    printPdf(chromePath, opts.printHtml || htmlOut, pdfOut);
    info = await readPdfPages(pdfOut);
    const stable = pages && Object.keys(info.pages).every((k) => pages[k] === info.pages[k]);
    pages = info.pages;
    if (stable) break;
  }

  if (opts.printParts && opts.fullHtml !== false) {
    const full = buildHtml(parts, { ...meta, edition: 'Full HTML edition — every chapter and every answer' }, null, { noPages: true });
    fs.writeFileSync(htmlOut, full.html, 'utf8');
    console.log(`Generated full HTML edition: ${path.relative(ROOT, htmlOut)} (${full.chapterCount} chapters)`);
  }
  if (!chromePath) {
    console.log(`Generated HTML only: ${path.relative(ROOT, opts.printHtml || htmlOut)}`);
    return;
  }
  const sizeMb = (fs.statSync(pdfOut).size / (1024 * 1024)).toFixed(2);
  console.log(
    `Generated PDF: ${path.relative(ROOT, pdfOut)} — ${info.numPages} A4 pages, ${result.chapterCount} chapters, ${result.index.length} index entries (${sizeMb} MB)`
  );
  if (info.mermaidErrors.length) {
    console.warn(`WARNING: mermaid syntax errors rendered on page(s): ${info.mermaidErrors.join(', ')}`);
    process.exitCode = 1;
  }
}

// ---------------------------------------------------------------------------
// Archive previous PDFs (version + timestamp)
// ---------------------------------------------------------------------------
function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function archivePreviousPdf(pdfPath, version) {
  if (!fs.existsSync(pdfPath)) return;
  fs.mkdirSync(ARCHIVE_DIR, { recursive: true });
  const manifest = fs.existsSync(MANIFEST_PATH) ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) : [];

  const currentHash = sha256(pdfPath);
  const baseName = path.basename(pdfPath, '.pdf');
  const lastForBase = [...manifest].reverse().find((m) => m.baseName === baseName);
  if (lastForBase && lastForBase.sha256 === currentHash) return;

  const stat = fs.statSync(pdfPath);
  const d = stat.mtime;
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}-${pad(d.getSeconds())}`;
  const archiveName = `${baseName}_${version}_${stamp}.pdf`;
  fs.copyFileSync(pdfPath, path.join(ARCHIVE_DIR, archiveName));
  manifest.push({ baseName, archiveFile: archiveName, version, archivedAt: stamp, sizeBytes: stat.size, sha256: currentHash });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`Archived previous PDF -> book/archive/${archiveName}`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
fs.mkdirSync(OUT_DIR, { recursive: true });
const skipArchive = process.argv.includes('--skip-archive');
const archiveOnly = process.argv.includes('--archive-only');

const volumePdf = (v) => path.join(OUT_DIR, `${v.slug}.pdf`);

if (archiveOnly) {
  for (const v of VOLUMES) archivePreviousPdf(volumePdf(v), PROFILE.version);
  archivePreviousPdf(PRD_PDF_OUT, PROFILE.version);
  process.exit(0);
}

const chromePath = findChrome();
if (!chromePath) {
  console.warn('Chrome/Chromium not found; open the generated HTML in a browser and Print -> Save as PDF (A4).');
}

const projTitle = PROFILE.project?.title || 'Interview Readiness Book';
const cycle = PROFILE.project?.prepCycleLabel || `${PROFILE.prepYear}`;
const kicker = `${PROFILE.candidate.name} • ${cycle}`;
const onlyVol = Number((process.argv.find((a) => a.startsWith('--vol=')) || '').split('=')[1] || 0);

// 1) Three printed volumes (one PDF each).
for (const v of VOLUMES) {
  if (onlyVol && v.no !== onlyVol) continue;
  const parts = v.parts.map((p) => ({ ...p }));
  await compileDocument(
    parts,
    null,
    volumePdf(v),
    {
      volume: v.no,
      badge: `Interview Readiness Book • Volume ${v.no} of ${VOLUMES.length} • Edition ${PROFILE.edition ?? 1}`,
      title: `Volume ${v.no}<br/>${escapeHtml(v.title)}`,
      plainTitle: `${projTitle} — Vol ${v.no}: ${v.title}`,
      runningTitle: `Vol ${v.no} · ${v.title}`,
      kicker,
      subtitle: `${cycle} • ${v.subtitle}`,
      mapIntro: `Volume ${v.no} on one page. Numbers on the left are chapters; p. is the page. Read the TOP and MUST questions first.`,
    },
    chromePath,
    skipArchive,
    {
      printParts: parts.map((p) => ({ ...p, chapters: p.chapters.filter((c) => c.print !== false) })).filter((p) => p.chapters.length),
      printHtml: path.join(OUT_DIR, `print-vol${v.no}.html`),
      fullHtml: false,
    }
  );
}

// 2) One full interactive HTML edition with every chapter and every answer.
if (!onlyVol) {
  const full = buildHtml(PARTS, {
    badge: `Interview Readiness Book • Full HTML edition • Edition ${PROFILE.edition ?? 1}`,
    title: `${escapeHtml(projTitle)}<br/>Interview Readiness Book`,
    plainTitle: `${projTitle} — Interview Readiness Book (all volumes)`,
    runningTitle: 'Interview Readiness Book',
    kicker,
    subtitle: `${cycle} • All four volumes: JavaScript, Coding & Node · React & Frontend · System Design & Architecture · Applied AI & Agents`,
    edition: 'Full HTML edition — all four volumes, every chapter and every answer',
    mapIntro: 'All four volumes on one page. Click any chapter.',
  }, null, { noPages: true });
  fs.writeFileSync(HTML_OUT, full.html, 'utf8');
  console.log(`Generated full HTML edition: ${path.relative(ROOT, HTML_OUT)} (${full.chapterCount} chapters)`);
}

if (!onlyVol) await compileDocument(
  PRD_PARTS,
  PRD_HTML_OUT,
  PRD_PDF_OUT,
  {
    badge: `Preparation PRD & Plan • Edition ${PROFILE.edition ?? 1}`,
    title: `${escapeHtml(projTitle)}<br/>Preparation PRD &amp; Plan`,
    plainTitle: `${projTitle} — Preparation PRD & Plan`,
    runningTitle: 'Preparation PRD & Plan',
    kicker: `${PROFILE.candidate.name} • ${cycle}`,
    subtitle: `${cycle} • Targets, rounds, weekly plan, coding drills & checklists`,
  },
  chromePath,
  skipArchive
);

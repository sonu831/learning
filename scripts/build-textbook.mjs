#!/usr/bin/env node
/**
 * Builds a complete, print-ready HTML + PDF Textbook from the entire
 * 2027 Staff Full Stack & AI Architect repository.
 *
 * Usage: npm run build:book
 * Output:
 *   - book/Staff-AI-Architect-2027-Textbook.html
 *   - book/Staff-AI-Architect-2027-Textbook.pdf
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import hljs from 'highlight.js';
import { Marked } from 'marked';

const ROOT = path.resolve(import.meta.dirname, '..');
const PROFILE = JSON.parse(fs.readFileSync(path.join(ROOT, 'profile/resume-profile.json'), 'utf8'));
const OUT_DIR = path.join(ROOT, 'book');
const ARCHIVE_DIR = path.join(OUT_DIR, 'archive');
const MANIFEST_PATH = path.join(ARCHIVE_DIR, 'manifest.json');
const HTML_OUT = path.join(OUT_DIR, 'FullStack-AI-Architect-Atlas.html');
const PDF_OUT = path.join(OUT_DIR, 'FullStack-AI-Architect-Atlas.pdf');
const PRD_HTML_OUT = path.join(OUT_DIR, 'Career-Prep-PRD.html');
const PRD_PDF_OUT = path.join(OUT_DIR, 'Career-Prep-PRD.pdf');

const CHROME_CANDIDATES = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
];

const PRD_PARTS = [
  {
    partTitle: 'Product Requirements Document — 2027 Interview Atlas (Last 2–3 Years: 2024–2026 Loops)',
    chapters: [
      { title: '2027 Preparation PRD (Scope, Personas, Gates & KPIs)', file: 'PRD.md', stars: '★★★', freq: '2024–26 · Core Scope' },
      { title: '20-Week (Jan–May 2027) Execution Plan', file: 'staff-architect-forge/00-START-HERE-2027-PLAN.md', stars: '★★★', freq: '2024–26 · Master Plan' },
      { title: 'Indian & Global Round 1–2 Playbook', file: 'staff-architect-forge/01-market-playbook/00-round1-round2-indian-global-playbook.md', stars: '★★★', freq: '2024–26 · ~88/100' },
      { title: '2026–2027 Company-by-Company Coding Matrix', file: 'staff-architect-forge/01-market-playbook/01-2026-2027-company-coding-matrix.md', stars: '★★★', freq: '2024–26 · ~86/100' },
      { title: 'Complete 74-Question Skill Bank & Ask Counts (Product / Service / GCC)', file: 'staff-architect-forge/01-market-playbook/02-complete-skill-question-bank-with-star-ratings.md', stars: '★★★', freq: '2024–26 · 74 Qs' },
      { title: 'TCS, Wipro, Infosys, Mid-Size & GCC Playbook', file: 'staff-architect-forge/01-market-playbook/03-tcs-wipro-infosys-midsize-gcc-guide.md', stars: '★★★', freq: '2024–26 · ~80/100' },
      { title: 'Master 2027 Coding & System Design Checklist', file: 'staff-architect-forge/06-month5-behavioral-and-mocks/02-master-2027-checklist.md', stars: '★★★', freq: '2024–26 · Checklist' },
      { title: 'Mock Interview Scorecard Log', file: 'staff-architect-forge/06-month5-behavioral-and-mocks/03-mock-interview-scorecard-log.md', stars: '★★☆', freq: '2024–26 · Scorecard' },
    ],
  },
];

const PARTS = [
  {
    partTitle: 'Part I — 2027 PRD, Master Plan & Market Playbook (2024–2026 Loops)',
    chapters: [
      { title: '2027 Preparation PRD (Objectives, Scope & KPIs)', file: 'PRD.md', stars: '★★★', freq: '2024–26 · Core Scope' },
      { title: '20-Week (Jan–May 2027) Execution Plan', file: 'staff-architect-forge/00-START-HERE-2027-PLAN.md', stars: '★★★', freq: '2024–26 · Master Plan' },
      { title: 'Indian & Global Round 1–2 Playbook', file: 'staff-architect-forge/01-market-playbook/00-round1-round2-indian-global-playbook.md', stars: '★★★', freq: '2024–26 · ~88/100' },
      { title: '2026–2027 Company-by-Company Coding Matrix', file: 'staff-architect-forge/01-market-playbook/01-2026-2027-company-coding-matrix.md', stars: '★★★', freq: '2024–26 · ~86/100' },
      { title: 'Complete 74-Question Skill Bank & Ask Counts (Product / Service / GCC)', file: 'staff-architect-forge/01-market-playbook/02-complete-skill-question-bank-with-star-ratings.md', stars: '★★★', freq: '2024–26 · 74 Qs' },
      { title: 'TCS, Wipro, Infosys, Mid-Size & GCC Playbook', file: 'staff-architect-forge/01-market-playbook/03-tcs-wipro-infosys-midsize-gcc-guide.md', stars: '★★★', freq: '2024–26 · ~80/100' },
    ],
  },
  {
    partTitle: 'Part II — JavaScript & TypeScript Foundations (2024–2026)',
    chapters: [
      { title: 'JS Core: Closures, This, Prototypes & Event Loop Q&As', file: 'JS/01-js-core-closures-this-prototypes-qna.md', stars: '★★★', freq: '2024–26 · ~90/100' },
      { title: 'JS Polyfills, CreateStore, DeepMerge & Output Puzzles (Runnable)', file: 'JS/02-js-polyfills-and-output-puzzles.js', stars: '★★★', freq: '2024–26 · ~80/100' },
      { title: 'TypeScript Staff Challenges (Runnable)', file: 'staff-architect-forge/02-month1-core-dsa-and-js/04-typescript-staff-challenges.ts', stars: '★★★', freq: '2024–26 · ~78/100' },
    ],
  },
  {
    partTitle: 'Part III — React, Next.js & Micro-Frontends (2024–2026)',
    chapters: [
      { title: 'React Core, Hooks, Fiber & Performance Q&As', file: 'react/01-react-core-hooks-and-fiber-qna.md', stars: '★★★', freq: '2024–26 · ~88/100' },
      { title: 'Next.js App Router, RSC & Micro-Frontends', file: 'react/02-nextjs-rsc-and-microfrontends.md', stars: '★★★', freq: '2024–26 · ~74/100' },
      { title: 'React & TypeScript Live UI Coding Drills (10 Patterns)', file: 'staff-architect-forge/03-month2-lld-react-python-db/03-react-ui-coding-drills.md', stars: '★★★', freq: '2024–26 · ~82/100' },
      { title: 'Frontend, Next.js & MFE Deep-Dive Q&As (15 Questions)', file: 'staff-architect-forge/04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md', stars: '★★★', freq: '2024–26 · ~80/100' },
    ],
  },
  {
    partTitle: 'Part IV — Node.js, Databases, AWS & Kubernetes (2024–2026)',
    chapters: [
      { title: 'Node.js Internals, libuv, Streams & Graceful Shutdown', file: 'nodejs/01-nodejs-internals-eventloop-streams.md', stars: '★★★', freq: '2024–26 · ~86/100' },
      { title: 'Node.js Event Loop Traps & Backpressure Code (Runnable)', file: 'nodejs/02-nodejs-coding-and-output-traps.js', stars: '★★★', freq: '2024–26 · ~82/100' },
      { title: 'MongoDB & PostgreSQL Coding/Query Drills', file: 'staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md', stars: '★★★', freq: '2024–26 · ~80/100' },
      { title: 'AWS Solutions Architect (SAA-C03) & Cloud Cost Q&As', file: 'aws/01-aws-saa-and-microservices-qna.md', stars: '★★★', freq: '2024–26 · ~76/100' },
      { title: 'Kubernetes (EKS) & Docker Ephemeral Environments', file: 'aws/02-kubernetes-eks-ephemeral-envs.md', stars: '★★★', freq: '2024–26 · ~72/100' },
      { title: 'Backend, Node.js, AWS & K8s Deep-Dive Q&As (15 Questions)', file: 'staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md', stars: '★★★', freq: '2024–26 · ~82/100' },
    ],
  },
  {
    partTitle: 'Part V — Applied AI, RAG & Multi-Agent Systems (2024–2026 JS-First)',
    chapters: [
      { title: 'Applied AI, RAG, Multi-Agent & JS Libraries Guide (15 Q&As)', file: 'staff-architect-forge/04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md', stars: '★★★', freq: '2024–26 · ~90/100' },
      { title: 'Pure JavaScript Applied AI, RAG & Multi-Agent Drills (Runnable)', file: 'staff-architect-forge/03-month2-lld-react-python-db/06-js-applied-ai-rag-agents-drills.js', stars: '★★★', freq: '2024–26 · ~86/100' },
      { title: 'Real-World Production Scenarios (2025–2027)', file: 'staff-architect-forge/04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md', stars: '★★★', freq: '2025–26 · ~80/100' },
      { title: 'Python AI Bridge Drills (Optional Secondary Bridge)', file: 'staff-architect-forge/03-month2-lld-react-python-db/04-python-ai-bridge-drills.py', stars: '★☆☆', freq: '2024–26 · ~30/100' },
    ],
  },
  {
    partTitle: 'Part VI — DSA, Async Concurrency & Round 2 Machine Coding (2024–2026)',
    chapters: [
      { title: 'Basic-to-Intermediate DSA (15 Problems + Tests)', file: 'staff-architect-forge/02-month1-core-dsa-and-js/01-basic-to-intermediate-dsa.js', stars: '★★★', freq: '2024–26 · ~84/100' },
      { title: 'Advanced DSA: Trees, Graphs, Heaps & DP (12 Problems)', file: 'staff-architect-forge/02-month1-core-dsa-and-js/02-advanced-dsa-trees-graphs-dp.js', stars: '★★☆', freq: '2024–26 · ~60/100' },
      { title: 'JS Async, Rate Limiters & Concurrency Core (18 Suites)', file: 'staff-architect-forge/02-month1-core-dsa-and-js/03-js-async-machine-coding.js', stars: '★★★', freq: '2024–26 · ~90/100' },
      { title: 'India Round 2 LLD / Machine Coding Solutions (4 Suites)', file: 'staff-architect-forge/03-month2-lld-react-python-db/01-lld-machine-coding-solutions.js', stars: '★★★', freq: '2024–26 · ~82/100' },
      { title: '2026 India Product-to-Service Coding Pack (9 Suites)', file: 'staff-architect-forge/03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js', stars: '★★★', freq: '2024–26 · ~84/100' },
    ],
  },
  {
    partTitle: 'Part VII — Staff System Design (10 Complete 2024–2026 Blueprints)',
    chapters: [
      { title: '45-Min Staff Whiteboard Framework & Decision Matrix', file: 'system-design/README.md', stars: '★★★', freq: '2024–26 · ~90/100' },
      { title: 'Design 01: Multi-Tenant RAG & Prompt Platform (Fuel-ix)', file: 'staff-architect-forge/05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md', stars: '★★★', freq: '2024–26 · ~88/100' },
      { title: 'Design 02: Multi-Agent Log Triage (ADEPT)', file: 'staff-architect-forge/05-month4-staff-system-design/02-adept-multi-agent-log-triage.md', stars: '★★★', freq: '2024–26 · ~78/100' },
      { title: 'Design 03: Ephemeral K8s Sandboxes for 3,000+ Customers (Alkami)', file: 'staff-architect-forge/05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md', stars: '★★★', freq: '2024–26 · ~72/100' },
      { title: 'Design 04: Real-Time 70+ Lang Text & Voice Translation (TELUS)', file: 'staff-architect-forge/05-month4-staff-system-design/04-telus-realtime-text-voice-translation.md', stars: '★★☆', freq: '2024–26 · ~44/100' },
      { title: 'Design 05: Distributed Rate Limiter & API Gateway', file: 'staff-architect-forge/05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md', stars: '★★★', freq: '2024–26 · ~86/100' },
      { title: 'Design 06: Idempotent Payment & Double-Entry Ledger', file: 'staff-architect-forge/05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md', stars: '★★★', freq: '2024–26 · ~84/100' },
      { title: 'Design 07: URL Shortener & ClickHouse Analytics', file: 'staff-architect-forge/05-month4-staff-system-design/07-url-shortener-and-analytics-pipeline.md', stars: '★★★', freq: '2024–26 · ~74/100' },
      { title: 'Design 08: Real-Time Notifications & Activity Feed', file: 'staff-architect-forge/05-month4-staff-system-design/08-realtime-notifications-and-activity-feed.md', stars: '★★★', freq: '2024–26 · ~80/100' },
      { title: 'Design 09: Distributed Webhook Delivery & Job Scheduler', file: 'staff-architect-forge/05-month4-staff-system-design/09-distributed-webhook-and-job-scheduler.md', stars: '★★★', freq: '2024–26 · ~76/100' },
      { title: 'Design 10: Scalable Autocomplete & Hybrid Search', file: 'staff-architect-forge/05-month4-staff-system-design/10-scalable-autocomplete-and-hybrid-search.md', stars: '★★★', freq: '2024–26 · ~78/100' },
    ],
  },
  {
    partTitle: 'Part VIII — Behavioral STAR Bank, Resume Audit & Checklist',
    chapters: [
      { title: 'STAR Stories & Resume Reality Check', file: 'staff-architect-forge/06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md', stars: '★★★', freq: '2024–26 · ~90/100' },
      { title: 'Master 2027 Coding & System Design Checklist', file: 'staff-architect-forge/06-month5-behavioral-and-mocks/02-master-2027-checklist.md', stars: '★★★', freq: '2024–26 · Checklist' },
      { title: 'Mock Interview Scorecard Log', file: 'staff-architect-forge/06-month5-behavioral-and-mocks/03-mock-interview-scorecard-log.md', stars: '★★☆', freq: '2024–26 · Scorecard' },
    ],
  },
];

function escapeCss(str) {
  return String(str).replaceAll('\\', '\\\\').replaceAll('"', '\\"');
}

function escapeHtml(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

const marked = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    code({ text, lang }) {
      const cleanLang = (lang || '').trim().toLowerCase();
      if (cleanLang === 'mermaid') {
        return `<div class="mermaid-box"><div class="mermaid-label">Architecture &amp; Flow Diagram</div><div class="mermaid">${escapeHtml(text)}</div></div>`;
      }
      let highlighted;
      if (cleanLang && hljs.getLanguage(cleanLang)) {
        highlighted = hljs.highlight(text, { language: cleanLang }).value;
      } else {
        highlighted = hljs.highlightAuto(text).value;
      }
      return `<pre class="code-block"><code class="hljs language-${escapeHtml(cleanLang || 'text')}">${highlighted}</code></pre>`;
    },
  },
});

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
    return marked.parse(cleaned);
  }
  const langMap = { '.js': 'javascript', '.ts': 'typescript', '.py': 'python' };
  const lang = langMap[ext] || 'text';
  const lines = raw.split('\n');
  const testStartIdx = lines.findIndex((line) => /^\s*(?:\/\/|#)\s*Self-Tests\b/.test(line));
  const trimmedCode =
    testStartIdx !== -1
      ? `${lines.slice(0, testStartIdx).join('\n').trimEnd()}\n\n${ext === '.py' ? '#' : '//'} [Self-test assertions omitted from PDF to save reading time — run: npm test]`
      : raw;
  return marked.parse(`\`\`\`${lang}\n${trimmedCode}\n\`\`\``);
}

function buildHtml(parts, { badge, title, subtitle }) {
  let chapterCounter = 0;
  const tocParts = [];
  const bodyParts = [];

  for (const part of parts) {
    const tocItems = [];
    const chapterHtmlList = [];

    for (const ch of part.chapters) {
      chapterCounter++;
      const anchor = `ch-${chapterCounter}`;
      const starBadge = ch.stars || '★★★';
      const freqBadge = ch.freq ? `<span class="toc-freq">${escapeHtml(ch.freq)}</span>` : '';
      tocItems.push(
        `<li><a href="#${anchor}"><span class="toc-num">Ch. ${String(chapterCounter).padStart(2, '0')}</span> <span class="toc-stars">${starBadge}</span> ${freqBadge} ${escapeHtml(ch.title)}</a><span class="toc-path">${escapeHtml(ch.file)}</span></li>`
      );
      const rendered = readChapterAsHtml(ch.file);
      chapterHtmlList.push(`
        <section class="chapter" id="${anchor}">
          <div class="chapter-meta">
            <span><strong>Ch. ${chapterCounter}</strong> <span class="toc-stars">${starBadge}</span> ${freqBadge} &bull; <code>${escapeHtml(ch.file)}</code></span>
            <span class="chapter-sec">${escapeHtml(part.partTitle)}</span>
          </div>
          ${rendered}
        </section>
      `);
    }

    tocParts.push(`
      <div class="toc-part">
        <h3>${escapeHtml(part.partTitle)}</h3>
        <ul>${tocItems.join('\n')}</ul>
      </div>
    `);

    const projectTitle = PROFILE.project?.title || 'Full Stack & AI Architect Atlas';
    bodyParts.push(`
      <div class="part-divider">
        <div class="part-kicker">${escapeHtml(PROFILE.candidate.name)} &bull; ${escapeHtml(projectTitle)} (${PROFILE.prepYear})</div>
        <h1>${escapeHtml(part.partTitle)}</h1>
      </div>
      ${chapterHtmlList.join('\n')}
    `);
  }

  const projectTitle = PROFILE.project?.title || 'Full Stack & AI Architect Atlas';
  const now = new Date();
  const builtOn = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 8)}`;
  const hljsCssPath = path.join(ROOT, 'node_modules/highlight.js/styles/github.min.css');
  const hljsCss = fs.existsSync(hljsCssPath) ? fs.readFileSync(hljsCssPath, 'utf8') : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    ${hljsCss}
    @page {
      size: A4;
      margin: 10mm 8mm 10mm 8mm;
      @top-left {
        content: "${escapeCss(badge)}";
        font-size: 7pt;
        color: #64748b;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      @top-right {
        content: "${escapeCss(projectTitle)} • ${escapeCss(PROFILE.version)} • Sec/Page " counter(page);
        font-size: 7pt;
        font-weight: 600;
        color: #334155;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      @bottom-center {
        content: "Page " counter(page) " of " counter(pages);
        font-size: 7.2pt;
        color: #475569;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
    }
    @page :first {
      @top-left { content: ""; }
      @top-right { content: ""; }
      @bottom-center { content: ""; }
    }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Helvetica, Arial, sans-serif;
      color: #111827;
      font-size: 9.6pt;
      line-height: 1.45;
      margin: 0;
      padding: 0;
      background: #ffffff;
    }
    .cover {
      page-break-after: always;
      padding: 20mm 8mm 10mm 8mm;
      border-top: 6px solid #1d4ed8;
    }
    .cover-badge {
      display: inline-block;
      background: #eff6ff;
      color: #1d4ed8;
      border: 1px solid #bfdbfe;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 8.5pt;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .cover h1 {
      font-size: 24pt;
      line-height: 1.15;
      margin: 12px 0 8px;
      color: #0f172a;
    }
    .cover-sub {
      font-size: 11.5pt;
      color: #334155;
      margin-bottom: 14px;
    }
    .cover-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 10px 12px;
      margin-top: 12px;
      font-size: 9.2pt;
    }
    .cover-card p { margin: 4px 0; }
    .toc {
      page-break-after: always;
      padding: 2px 0;
    }
    .toc h2 {
      font-size: 15pt;
      border-bottom: 2px solid #1d4ed8;
      padding-bottom: 4px;
      margin: 0 0 8px;
    }
    .toc-part { margin-bottom: 8px; break-inside: avoid; }
    .toc-part h3 {
      font-size: 10pt;
      color: #1e3a8a;
      margin: 5px 0 2px;
    }
    .toc-part ul { list-style: none; padding: 0; margin: 0; }
    .toc-part li {
      display: flex;
      justify-content: space-between;
      gap: 6px;
      padding: 1.5px 0;
      border-bottom: 1px dotted #e2e8f0;
      font-size: 8.5pt;
    }
    .toc-part a { color: #0f172a; text-decoration: none; }
    .toc-num { font-weight: 700; color: #1d4ed8; margin-right: 4px; }
    .toc-stars { color: #b45309; font-weight: 700; letter-spacing: 0.02em; margin-right: 4px; }
    .toc-freq {
      display: inline-block;
      background: #eff6ff;
      color: #1e40af;
      border: 1px solid #bfdbfe;
      border-radius: 3px;
      padding: 0 4px;
      font-size: 7pt;
      font-weight: 600;
      margin-right: 4px;
      white-space: nowrap;
    }
    .toc-path { color: #64748b; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 7.4pt; }
    .part-divider {
      page-break-before: always;
      background: #0f172a;
      color: #f8fafc;
      padding: 10px 14px;
      border-radius: 6px;
      margin-bottom: 10px;
    }
    .part-kicker {
      font-size: 8pt;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #93c5fd;
      margin-bottom: 2px;
    }
    .part-divider h1 {
      margin: 0;
      font-size: 15pt;
      color: #ffffff;
    }
    .chapter {
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid #e2e8f0;
    }
    .chapter + .chapter { page-break-before: always; }
    .chapter-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-size: 7.8pt;
      color: #475569;
      background: #f1f5f9;
      padding: 3px 8px;
      border-radius: 4px;
      margin-bottom: 6px;
    }
    .chapter-sec {
      font-weight: 600;
      color: #1e3a8a;
      text-align: right;
    }
    h1, h2, h3, h4 {
      color: #0f172a;
      break-after: avoid;
      page-break-after: avoid;
    }
    h1 { font-size: 14.5pt; margin: 6px 0 6px; }
    h2 { font-size: 12pt; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-top: 10px; }
    h3 { font-size: 10.4pt; color: #1e3a8a; margin-top: 8px; }
    p, ul, ol { margin: 4px 0; }
    blockquote {
      margin: 6px 0;
      padding: 5px 9px;
      background: #f8fafc;
      border-left: 3px solid #2563eb;
      color: #334155;
      font-size: 8.8pt;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 6px 0;
      font-size: 8.2pt;
      break-inside: avoid;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 3.5px 5px;
      text-align: left;
      vertical-align: top;
    }
    th { background: #f1f5f9; font-weight: 700; }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 8.2pt;
      background: #f1f5f9;
      padding: 1px 3px;
      border-radius: 3px;
    }
    pre.code-block {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 5px;
      padding: 6px 8px;
      margin: 6px 0;
      overflow-x: hidden;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      word-break: break-word;
      font-size: 8pt;
      line-height: 1.42;
    }
    pre.code-block code { background: transparent; padding: 0; font-size: inherit; }
    .mermaid-box {
      border: 1px solid #bfdbfe;
      background: #f8fafc;
      border-radius: 8px;
      padding: 10px 12px;
      margin: 12px 0;
      break-inside: avoid;
      text-align: center;
    }
    .mermaid-label {
      font-size: 8pt;
      font-weight: 700;
      color: #1d4ed8;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-bottom: 6px;
      text-align: left;
    }
    .mermaid svg {
      max-width: 100%;
      height: auto;
    }
    a { color: #1d4ed8; }
  </style>
</head>
<body>
  <section class="cover">
    <span class="cover-badge">${escapeHtml(badge)}</span>
    <h1>${title}</h1>
    <div class="cover-sub">${escapeHtml(subtitle)}</div>
    <div class="cover-card">
      <p><strong>Author / Owner:</strong> ${escapeHtml(PROFILE.candidate.name)} (${escapeHtml(PROFILE.candidate.experienceSummary)} &bull; ${escapeHtml(PROFILE.candidate.certification)})</p>
      <p><strong>Version &amp; Year Tag:</strong> <code>${escapeHtml(PROFILE.version)}</code> &bull; Prep Year <code>${PROFILE.prepYear}</code> &bull; Resume Hash <code>${escapeHtml(PROFILE.resumeSha256.slice(0, 12))}</code></p>
      <p><strong>Target Roles:</strong> ${escapeHtml(PROFILE.candidate.targetRoles.join(', '))}</p>
      <p><strong>Target Loops:</strong> ${escapeHtml(PROFILE.candidate.targetCompanies.join(', '))}</p>
      <p><strong>Coverage:</strong> ${chapterCounter} Chapters across ${parts.length} Parts &bull; 79 Runnable Test Suites (<code>npm test</code>)</p>
      <p><strong>Compiled:</strong> ${builtOn}</p>
    </div>
  </section>

  <section class="toc">
    <h2>Table of Contents</h2>
    ${tocParts.join('\n')}
  </section>

  ${bodyParts.join('\n')}
  <script>
    ${(() => {
      const mPath = path.join(ROOT, 'node_modules/mermaid/dist/mermaid.min.js');
      return fs.existsSync(mPath) ? fs.readFileSync(mPath, 'utf8') : '';
    })()}
    if (window.mermaid) {
      window.mermaid.initialize({
        startOnLoad: true,
        theme: 'default',
        securityLevel: 'loose',
        flowchart: { htmlLabels: false, useMaxWidth: true },
      });
    }
  </script>
</body>
</html>`;
}

function findChrome() {
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function archivePreviousPdf(pdfPath, version) {
  if (!fs.existsSync(pdfPath)) return;
  fs.mkdirSync(ARCHIVE_DIR, { recursive: true });
  const manifest = fs.existsSync(MANIFEST_PATH)
    ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
    : [];

  const currentHash = sha256(pdfPath);
  const baseName = path.basename(pdfPath, '.pdf');
  const lastForBase = [...manifest].reverse().find((m) => m.baseName === baseName);
  if (lastForBase && lastForBase.sha256 === currentHash) {
    return; // Exact PDF already archived
  }

  const stat = fs.statSync(pdfPath);
  const d = stat.mtime;
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}-${pad(d.getSeconds())}`;
  const archiveName = `${baseName}_${version}_${stamp}.pdf`;
  const archiveDest = path.join(ARCHIVE_DIR, archiveName);

  fs.copyFileSync(pdfPath, archiveDest);
  manifest.push({
    baseName,
    archiveFile: archiveName,
    version,
    archivedAt: stamp,
    sizeBytes: stat.size,
    sha256: currentHash,
  });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`Archived previous PDF -> book/archive/${archiveName}`);
}

function compileDocument(parts, htmlOut, pdfOut, meta, chromePath, skipArchive) {
  if (!skipArchive) {
    archivePreviousPdf(pdfOut, PROFILE.version);
  }
  const html = buildHtml(parts, meta);
  fs.writeFileSync(htmlOut, html, 'utf8');
  console.log(`Generated HTML: ${path.relative(ROOT, htmlOut)} (${Math.round(Buffer.byteLength(html) / 1024)} KB)`);

  if (!chromePath) return;

  execFileSync(
    chromePath,
    [
      '--headless',
      '--disable-gpu',
      '--no-pdf-header-footer',
      '--virtual-time-budget=10000',
      `--print-to-pdf=${pdfOut}`,
      pathToFileURL(htmlOut).href,
    ],
    { stdio: 'inherit' }
  );

  const stats = fs.statSync(pdfOut);
  console.log(`Generated PDF:  ${path.relative(ROOT, pdfOut)} (${(stats.size / (1024 * 1024)).toFixed(2)} MB)`);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const skipArchive = process.argv.includes('--skip-archive');
const archiveOnly = process.argv.includes('--archive-only');

if (archiveOnly) {
  archivePreviousPdf(PDF_OUT, PROFILE.version);
  archivePreviousPdf(PRD_PDF_OUT, PROFILE.version);
  process.exit(0);
}

const chromePath = findChrome();
if (!chromePath) {
  console.warn('Chrome/Chromium binary not found; open generated HTML files in your browser and Print -> Save as PDF.');
}

const projTitle = PROFILE.project?.title || 'Full Stack & AI Architect Atlas';
const projTagline = PROFILE.project?.tagline || 'Production Engineering, Distributed Systems, Applied AI & Architecture Playbook';

compileDocument(
  PARTS,
  HTML_OUT,
  PDF_OUT,
  {
    badge: `${projTitle} (${PROFILE.prepYear})`,
    title: `${escapeHtml(projTitle)}<br/>Engineering &amp; Systems Playbook`,
    subtitle: projTagline,
  },
  chromePath,
  skipArchive
);

compileDocument(
  PRD_PARTS,
  PRD_HTML_OUT,
  PRD_PDF_OUT,
  {
    badge: `Career Preparation PRD (${PROFILE.prepYear})`,
    title: `${escapeHtml(projTitle)}<br/>Preparation PRD &amp; Execution Plan`,
    subtitle: `${PROFILE.project?.prepCycleLabel || PROFILE.prepYear} • Target Roles, Company Loops, Pass Gates & Scorecard`,
  },
  chromePath,
  skipArchive
);

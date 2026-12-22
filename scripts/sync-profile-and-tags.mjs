#!/usr/bin/env node
/**
 * Syncs resume metadata, version tags (vYYYY.M.P), year tags (#Year-2027),
 * and read-tracking headers across all study files from profile/resume-profile.json.
 *
 * Usage: npm run sync:resume
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PROFILE_PATH = path.join(ROOT, 'profile/resume-profile.json');

const TRACKED_FILES = [
  'PRD.md',
  'JS/01-js-core-closures-this-prototypes-qna.md',
  'JS/02-js-polyfills-and-output-puzzles.js',
  'react/01-react-core-hooks-and-fiber-qna.md',
  'react/02-nextjs-rsc-and-microfrontends.md',
  'nodejs/01-nodejs-internals-eventloop-streams.md',
  'nodejs/02-nodejs-coding-and-output-traps.js',
  'aws/01-aws-saa-and-microservices-qna.md',
  'aws/02-kubernetes-eks-ephemeral-envs.md',
  'system-design/README.md',
  'system-design/02-architecture-styles-and-design-patterns.md',
  'system-design/03-distributed-systems-building-blocks.md',
  'system-design/04-most-asked-system-design-questions.md',
  'staff-architect-forge/00-edition-notes.md',
  'staff-architect-forge/00-must-know-first.md',
  'staff-architect-forge/00-START-HERE-2027-PLAN.md',
  'staff-architect-forge/01-market-playbook/04-how-to-answer-frameworks.md',
  'staff-architect-forge/04-month3-theory-and-applied-ai/00-ai-foundations-plain-english.md',
  'staff-architect-forge/04-month3-theory-and-applied-ai/05-ai-agents-fundamentals-and-design.md',
  'staff-architect-forge/04-month3-theory-and-applied-ai/06-llmops-evals-observability-security.md',
  'staff-architect-forge/04-month3-theory-and-applied-ai/07-agentic-ai-bfsi-and-leadership.md',
  'staff-architect-forge/04-month3-theory-and-applied-ai/08-multi-agent-systems-mcp-a2a-frameworks.md',
  'staff-architect-forge/05-month4-staff-system-design/11-agentic-loan-kyc-automation-bfsi.md',
  'staff-architect-forge/01-market-playbook/00-round1-round2-indian-global-playbook.md',
  'staff-architect-forge/01-market-playbook/01-2026-2027-company-coding-matrix.md',
  'staff-architect-forge/01-market-playbook/02-complete-skill-question-bank-with-star-ratings.md',
  'staff-architect-forge/01-market-playbook/03-tcs-wipro-infosys-midsize-gcc-guide.md',
  'staff-architect-forge/02-month1-core-dsa-and-js/01-basic-to-intermediate-dsa.js',
  'staff-architect-forge/02-month1-core-dsa-and-js/02-advanced-dsa-trees-graphs-dp.js',
  'staff-architect-forge/02-month1-core-dsa-and-js/03-js-async-machine-coding.js',
  'staff-architect-forge/02-month1-core-dsa-and-js/04-typescript-staff-challenges.ts',
  'staff-architect-forge/02-month1-core-dsa-and-js/05-coding-rounds-1-and-2-dsa-and-js.md',
  'staff-architect-forge/03-month2-lld-react-python-db/01-lld-machine-coding-solutions.js',
  'staff-architect-forge/03-month2-lld-react-python-db/02-2026-india-profile-coding-pack.js',
  'staff-architect-forge/03-month2-lld-react-python-db/03-react-ui-coding-drills.md',
  'staff-architect-forge/03-month2-lld-react-python-db/04-python-ai-bridge-drills.py',
  'staff-architect-forge/03-month2-lld-react-python-db/05-db-mongo-postgres-coding-drills.md',
  'staff-architect-forge/03-month2-lld-react-python-db/06-js-applied-ai-rag-agents-drills.js',
  'staff-architect-forge/04-month3-theory-and-applied-ai/01-applied-ai-rag-multi-agent.md',
  'staff-architect-forge/04-month3-theory-and-applied-ai/02-frontend-react-nextjs-mfe.md',
  'staff-architect-forge/04-month3-theory-and-applied-ai/03-backend-nodejs-aws-k8s.md',
  'staff-architect-forge/04-month3-theory-and-applied-ai/04-real-world-scenarios-2025-2027.md',
  'staff-architect-forge/05-month4-staff-system-design/01-fuelix-multi-tenant-rag-platform.md',
  'staff-architect-forge/05-month4-staff-system-design/02-adept-multi-agent-log-triage.md',
  'staff-architect-forge/05-month4-staff-system-design/03-alkami-k8s-ephemeral-sandboxes.md',
  'staff-architect-forge/05-month4-staff-system-design/04-telus-realtime-text-voice-translation.md',
  'staff-architect-forge/05-month4-staff-system-design/05-distributed-rate-limiter-and-api-gateway.md',
  'staff-architect-forge/05-month4-staff-system-design/06-idempotent-payment-and-ledger-system.md',
  'staff-architect-forge/05-month4-staff-system-design/07-url-shortener-and-analytics-pipeline.md',
  'staff-architect-forge/05-month4-staff-system-design/08-realtime-notifications-and-activity-feed.md',
  'staff-architect-forge/05-month4-staff-system-design/09-distributed-webhook-and-job-scheduler.md',
  'staff-architect-forge/05-month4-staff-system-design/10-scalable-autocomplete-and-hybrid-search.md',
  'staff-architect-forge/06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md',
  'staff-architect-forge/06-month5-behavioral-and-mocks/02-master-2027-checklist.md',
  'staff-architect-forge/06-month5-behavioral-and-mocks/03-mock-interview-scorecard-log.md',
];

function bumpPatch(version) {
  const m = String(version).match(/^v?(\d+)\.(\d+)\.(\d+)$/);
  if (!m) return version;
  return `v${m[1]}.${m[2]}.${Number(m[3]) + 1}`;
}

function sha256File(absPath) {
  return crypto.createHash('sha256').update(fs.readFileSync(absPath)).digest('hex');
}

function syncFileHeader(relPath, profile, entry) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Missing tracked file: ${relPath}`);
  }
  const ext = path.extname(relPath).toLowerCase();
  const raw = fs.readFileSync(abs, 'utf8');
  const lines = raw.split('\n');

  const statusLabel = entry.status === 'mastered'
    ? '[x] Mastered'
    : entry.status === 'read'
    ? '[x] Read'
    : '[ ] Unread';
  const readVal = entry.lastRead || 'Unread';
  const metaBody = `Version: ${profile.version} | Year: ${profile.prepYear} | Last-Read: ${readVal} | Status: ${statusLabel}`;

  const markerRegex = /Version:\s*v?\d+\.\d+\.\d+\s*\|\s*Year:\s*\d{4}/;
  const existingIdx = lines.findIndex((l) => markerRegex.test(l));

  if (ext === '.md') {
    const lineText = `> **Tracking:** \`${metaBody}\``;
    if (existingIdx !== -1) {
      lines[existingIdx] = lineText;
    } else {
      const insertAt = Math.min(2, lines.length);
      lines.splice(insertAt, 0, lineText);
    }
  } else if (ext === '.js' || ext === '.ts') {
    const lineText = ` * ${metaBody}`;
    if (existingIdx !== -1) {
      lines[existingIdx] = lineText;
    } else {
      const insertAt = lines[0]?.startsWith('/**') ? 1 : 0;
      lines.splice(insertAt, 0, lineText);
    }
  } else if (ext === '.py') {
    const lineText = `# ${metaBody}`;
    if (existingIdx !== -1) {
      lines[existingIdx] = lineText;
    } else {
      lines.unshift(lineText);
    }
  }

  const next = lines.join('\n');
  if (next !== raw) {
    fs.writeFileSync(abs, next, 'utf8');
    return true;
  }
  return false;
}

function buildProjectHeaderMarkdown(profile) {
  const p = profile.project || {
    code: 'architect-atlas',
    title: 'Full Stack & AI Architect Atlas',
    tagline: 'Production Engineering, Distributed Systems, Applied AI & Architecture Playbook',
    prepCycleLabel: `${profile.prepYear}`,
  };
  const c = profile.candidate;
  return [
    `> **Project:** \`${p.code}\` — **${p.title}**`,
    `> **Owner:** ${c.name} | ${c.headline} (\`${c.experienceSummary}\`, ${c.certification})`,
    `> **Focus:** ${p.tagline}`,
    `> **Active Cycle:** \`${profile.prepYear}\` (${p.prepCycleLabel}) — reusable across future cycles via [profile/resume-profile.json](./profile/resume-profile.json)`,
  ].join('\n');
}

function buildProfileSummaryMarkdown(profile) {
  const c = profile.candidate;
  const s = profile.skills;
  const anchors = profile.anchorProjects
    .map((p) => `- **${p.title}** (*${p.company}, ${p.period}*): ${p.impact}`)
    .join('\n');

  return [
    `> **Synced Resume Snapshot:** \`${profile.version}\` | **Prep Year:** \`${profile.prepYear}\` | **Source:** \`${profile.resumeSource}\` (\`sha256:${profile.resumeSha256.slice(0, 12)}\`) | **Last Synced:** \`${profile.lastSynced}\``,
    `- **Candidate:** ${c.name} — ${c.headline} (${c.experienceSummary})`,
    `- **Certification:** ${c.certification}`,
    `- **Core Stack:** ${[...s.frontend, ...s.backendAndCloud, ...s.appliedAI, ...s.databasesAndTools].join(', ')}`,
    `- **Target Roles:** ${c.targetRoles.join(' | ')}`,
    `- **Anchor Projects:**`,
    anchors,
  ].join('\n');
}

function syncTemplatedBlock(relPath, markerName, blockContent) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) return false;
  const raw = fs.readFileSync(abs, 'utf8');
  const startTag = `<!-- ${markerName}_START -->`;
  const endTag = `<!-- ${markerName}_END -->`;
  const sIdx = raw.indexOf(startTag);
  const eIdx = raw.indexOf(endTag);
  if (sIdx === -1 || eIdx === -1 || eIdx < sIdx) return false;

  const updated = `${raw.slice(0, sIdx + startTag.length)}\n${blockContent}\n${raw.slice(eIdx)}`;
  if (updated !== raw) {
    fs.writeFileSync(abs, updated, 'utf8');
    return true;
  }
  return false;
}

function main() {
  const shouldBump = process.argv.includes('--bump');
  const profile = JSON.parse(fs.readFileSync(PROFILE_PATH, 'utf8'));
  const resumeAbs = path.join(ROOT, profile.resumeSource);
  let resumeChanged = false;

  if (fs.existsSync(resumeAbs)) {
    const liveHash = sha256File(resumeAbs);
    if (liveHash !== profile.resumeSha256) {
      profile.resumeSha256 = liveHash;
      profile.version = bumpPatch(profile.version);
      profile.lastSynced = new Date().toISOString().slice(0, 10);
      resumeChanged = true;
      console.log(`Resume binary changed! Bumped profile version -> ${profile.version} (sha256:${liveHash.slice(0, 12)})`);
      console.log('Reminder: Update candidate/skills/anchorProjects in profile/resume-profile.json if your resume bullets changed, then run `npm run sync:resume && npm run build:book`.');
    }
  }

  if (shouldBump && !resumeChanged) {
    profile.version = bumpPatch(profile.version);
    profile.lastSynced = new Date().toISOString().slice(0, 10);
    console.log(`Release bump -> ${profile.version}`);
  }

  profile.readingProgress = profile.readingProgress || {};
  let updatedFiles = 0;

  for (const rel of TRACKED_FILES) {
    if (!profile.readingProgress[rel]) {
      profile.readingProgress[rel] = {
        year: profile.prepYear,
        version: profile.version,
        lastRead: null,
        status: 'unread',
      };
    } else {
      profile.readingProgress[rel].year = profile.prepYear;
      profile.readingProgress[rel].version = profile.version;
    }
    if (syncFileHeader(rel, profile, profile.readingProgress[rel])) {
      updatedFiles++;
    }
  }

  const projectMd = buildProjectHeaderMarkdown(profile);
  const blockMd = buildProfileSummaryMarkdown(profile);
  for (const target of ['README.md', 'PRD.md']) {
    if (syncTemplatedBlock(target, 'PROJECT_HEADER', projectMd)) updatedFiles++;
  }
  for (const target of [
    'README.md',
    'PRD.md',
    'staff-architect-forge/06-month5-behavioral-and-mocks/01-star-stories-and-resume-audit.md',
  ]) {
    if (syncTemplatedBlock(target, 'RESUME_PROFILE', blockMd)) updatedFiles++;
  }

  fs.writeFileSync(PROFILE_PATH, JSON.stringify(profile, null, 2) + '\n', 'utf8');
  console.log(
    `Synced ${TRACKED_FILES.length} tracked files (${updatedFiles} modified). Version=${profile.version}, Year=${profile.prepYear}, ResumeChanged=${resumeChanged}`
  );
}

main();

#!/usr/bin/env node
/**
 * Watches study folders for edits and automatically rebuilds the
 * latest PDF Textbook & PRD after a short debounce.
 *
 * Usage: make watch
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const WATCH_DIRS = [
  'JS',
  'react',
  'nodejs',
  'aws',
  'system-design',
  'staff-architect-forge',
  'profile',
  'resume',
];

let timer = null;
let building = false;

function rebuild(triggerFile) {
  if (building) return;
  building = true;
  console.log(`\n[watch] Change detected (${triggerFile}). Rebuilding Textbook & PRD PDFs...`);
  try {
    execFileSync('npm', ['run', 'build:book'], { cwd: ROOT, stdio: 'inherit' });
    console.log('[watch] PDFs updated successfully.');
  } catch (err) {
    console.error('[watch] Build failed:', err.message);
  } finally {
    building = false;
  }
}

function schedule(filename) {
  if (!filename) return;
  if (filename.includes('.DS_Store') || filename.startsWith('book')) return;
  clearTimeout(timer);
  timer = setTimeout(() => rebuild(filename), 800);
}

for (const dir of WATCH_DIRS) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) continue;
  fs.watch(abs, { recursive: true }, (_event, filename) => schedule(path.join(dir, filename || '')));
}

fs.watch(path.join(ROOT, 'PRD.md'), () => schedule('PRD.md'));
console.log('[watch] Watching study folders + resume/ for changes. Press Ctrl+C to stop.');

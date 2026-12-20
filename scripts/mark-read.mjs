#!/usr/bin/env node
/**
 * Marks a study file/chapter as read (or mastered) with today's date,
 * or prints a full year-wise reading progress report.
 *
 * Usage:
 *   npm run mark:read -- --list
 *   npm run mark:read -- react/01
 *   npm run mark:read -- 01-applied-ai mastered
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PROFILE_PATH = path.join(ROOT, 'profile/resume-profile.json');

const args = process.argv.slice(2);
const profile = JSON.parse(fs.readFileSync(PROFILE_PATH, 'utf8'));
const progress = profile.readingProgress || {};
const entries = Object.entries(progress);

if (args.length === 0 || args.includes('--list')) {
  const counts = { unread: 0, read: 0, mastered: 0 };
  console.log(`\n=== ${profile.prepYear} Preparation Reading Log (${profile.version}) ===\n`);
  for (const [file, info] of entries) {
    counts[info.status] = (counts[info.status] || 0) + 1;
    const icon = info.status === 'mastered' ? '[M]' : info.status === 'read' ? '[x]' : '[ ]';
    const dateStr = info.lastRead || '----------';
    console.log(`${icon} ${dateStr} | ${info.version} | ${file}`);
  }
  console.log(`\nSummary: ${counts.mastered || 0} mastered, ${counts.read || 0} read, ${counts.unread || 0} unread (${entries.length} total)\n`);
  process.exit(0);
}

const query = args[0];
const status = args[1] === 'mastered' ? 'mastered' : args[1] === 'unread' ? 'unread' : 'read';
const matches = entries.filter(([file]) => file.toLowerCase().includes(query.toLowerCase()));

if (matches.length === 0) {
  console.error(`No tracked file matched "${query}". Run \`npm run mark:read -- --list\` to see valid paths.`);
  process.exit(1);
}
if (matches.length > 1) {
  console.error(`Multiple files matched "${query}". Be more specific:\n${matches.map(([f]) => ` - ${f}`).join('\n')}`);
  process.exit(1);
}

const [targetFile] = matches[0];
const today = status === 'unread' ? null : new Date().toISOString().slice(0, 10);
profile.readingProgress[targetFile] = {
  year: profile.prepYear,
  version: profile.version,
  lastRead: today,
  status,
};
fs.writeFileSync(PROFILE_PATH, JSON.stringify(profile, null, 2) + '\n', 'utf8');

execFileSync(process.execPath, [path.join(ROOT, 'scripts/sync-profile-and-tags.mjs')], {
  stdio: 'inherit',
});
console.log(`Updated ${targetFile} -> status=${status}, lastRead=${today || 'Unread'}`);

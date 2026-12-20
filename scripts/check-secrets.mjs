#!/usr/bin/env node
// Fails if a committed file looks like it contains a real secret.
// Runs in CI and locally: `node scripts/check-secrets.mjs`
//
// It checks files tracked by Git (what would be pushed), never prints a full
// secret, and allows only clearly fake test values (example/invalid/test hosts,
// "synthetic"/"mock" Razorpay IDs).
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { basename } from 'node:path';

const MAX_BYTES = 2 * 1024 * 1024;

const trackedFiles = () => execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);

const isEnvFile = (path) => {
  const name = basename(path);
  if (name === '.env.example') return false;
  return name === '.env' || name.startsWith('.env.') || name.endsWith('.env');
};

const FAKE_HOST = /(^|\.)(example(\.[a-z]+)?|invalid|test|localhost)$|^127\.\d+\.\d+\.\d+$|^\[?::1\]?$|example/i;
const FAKE_WORD = /synthetic|fake|mock|example|dummy|placeholder/i;

const rules = [
  {
    name: 'MongoDB connection string with a password',
    pattern: /mongodb(?:\+srv)?:\/\/([^\s:/@'"`]+):([^\s@'"`]+)@([^\s/?:'"`]+)/gi,
    // Fake: reserved/example hosts, or placeholders like <password> and ${host}.
    isFake: (match) => FAKE_HOST.test(match[3])
      || [match[2], match[3]].some((part) => /^<.*>$/.test(part) || /^\$\{.*\}$/.test(part)),
  },
  {
    name: 'Razorpay live key',
    pattern: /rzp_live_[A-Za-z0-9]{6,}/g,
    isFake: (match) => FAKE_WORD.test(match[0]),
  },
  { name: 'Private key block', pattern: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/g },
  { name: 'AWS access key', pattern: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: 'GitHub token', pattern: /\bgh[pousr]_[A-Za-z0-9]{36,}\b/g },
  { name: 'Google API key', pattern: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { name: 'Slack token', pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g },
];

const mask = (text) => (text.length <= 12 ? '***' : `${text.slice(0, 8)}…(${text.length} chars)`);

const problems = [];
for (const path of trackedFiles()) {
  if (isEnvFile(path)) {
    problems.push(`${path}: environment file is committed (only .env.example files belong in Git)`);
    continue;
  }
  let size;
  try { size = statSync(path).size; } catch { continue; }
  if (size > MAX_BYTES) continue;
  const buffer = readFileSync(path);
  if (buffer.includes(0)) continue; // binary file
  const text = buffer.toString('utf8');

  for (const rule of rules) {
    for (const match of text.matchAll(rule.pattern)) {
      if (rule.isFake?.(match)) continue;
      const line = text.slice(0, match.index).split('\n').length;
      problems.push(`${path}:${line}: ${rule.name} (${mask(match[0])})`);
    }
  }
}

if (problems.length) {
  console.error('Possible secrets found in tracked files:');
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error('Remove them from Git, rotate the exposed values, and keep real values in the hosting dashboard.');
  process.exit(1);
}
console.log('No secrets found in tracked files.');

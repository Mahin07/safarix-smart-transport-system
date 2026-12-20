#!/usr/bin/env node
// Dependency audit gate for CI. Run from an app folder:
//   node ../scripts/audit-gate.mjs
//
// Fails when production dependencies have a CRITICAL advisory that is not in
// security/audit-allowlist.json. Allowlisted advisories are known issues whose
// fix needs a major upgrade that has not been approved yet; they are printed on
// every run so they stay visible. Lower severities are reported, not blocking.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RANK = { info: 0, low: 1, moderate: 2, high: 3, critical: 4 };
const BLOCKING = RANK.critical;

const allowlistPath = fileURLToPath(new URL('../security/audit-allowlist.json', import.meta.url));
const allowlist = new Map(JSON.parse(readFileSync(allowlistPath, 'utf8')).map((entry) => [entry.id, entry]));

let output;
try {
  output = execFileSync('npm', ['audit', '--omit=dev', '--json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
} catch (error) {
  // npm audit exits non-zero when it finds anything; the JSON is still on stdout.
  output = error.stdout;
  if (!output) {
    console.error('npm audit did not return a report.');
    process.exit(1);
  }
}

const report = JSON.parse(output);
if (report.error) {
  console.error(`npm audit failed: ${report.error.summary || report.error.code}`);
  process.exit(1);
}

const advisories = new Map();
for (const vulnerability of Object.values(report.vulnerabilities || {})) {
  for (const via of vulnerability.via || []) {
    if (typeof via !== 'object' || !via.url) continue; // transitive entry, reported by its own package
    const id = via.url.split('/').pop();
    advisories.set(id, { id, package: via.name, severity: via.severity, title: via.title });
  }
}

const blocking = [];
const accepted = [];
const reported = [];
for (const advisory of advisories.values()) {
  if ((RANK[advisory.severity] ?? 0) < BLOCKING) reported.push(advisory);
  else if (allowlist.has(advisory.id)) accepted.push(advisory);
  else blocking.push(advisory);
}

const line = (advisory) => `  - [${advisory.severity}] ${advisory.package}: ${advisory.title} (${advisory.id})`;
if (reported.length) console.log(`Not blocking (${reported.length} below critical):\n${reported.map(line).join('\n')}`);
if (accepted.length) {
  console.log(`Known critical issues allowed by security/audit-allowlist.json (${accepted.length}):`);
  for (const advisory of accepted) console.log(`${line(advisory)}\n      reason: ${allowlist.get(advisory.id).reason}`);
}
if (blocking.length) {
  console.error(`New critical advisories (${blocking.length}) - fix them or review before deploying:\n${blocking.map(line).join('\n')}`);
  process.exit(1);
}
console.log('Audit gate passed: no new critical advisories.');

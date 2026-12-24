#!/usr/bin/env node
/**
 * Repository secret scanner for tracked or staged files.
 * Usage:
 *   node scripts/secret-scan.mjs           # scan all git-tracked files
 *   node scripts/secret-scan.mjs --staged  # scan staged files (pre-commit)
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const isStaged = process.argv.includes('--staged');

function getRepoRoot() {
  try {
    return execFileSync('git', ['rev-parse', '--show-toplevel'], {
      encoding: 'utf8',
    }).trim();
  } catch {
    return process.cwd();
  }
}

const REPO_ROOT = getRepoRoot();

const SKIP_PATH_PATTERNS = [
  /^\.n8n_local\//,
  /(?:^|\/)google-services\.json$/,
  /\.(?:png|jpe?g|gif|webp|ico|bmp|tiff?|woff2?|ttf|otf|eot|pdf|zip|tar\.gz|tgz|rar|jar|apk|aab|so|dll|exe|bin|sqlite|sqlite-shm|sqlite-wal|db)$/i,
];

const RULES = [
  {
    name: 'JWT Token',
    regex: /(?<![A-Za-z0-9_-])eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}(?![A-Za-z0-9_-])/,
  },
  {
    name: 'Notion Token',
    regex: /(?<![A-Za-z0-9_])ntn_[A-Za-z0-9]{15,}(?![A-Za-z0-9_])/,
  },
  {
    name: 'OpenRouter API Key',
    regex: /(?<![A-Za-z0-9_-])sk-or-(?:v1-)?[A-Za-z0-9_-]{20,}(?![A-Za-z0-9_-])/,
  },
  {
    name: 'Google API Key',
    regex: /(?<![A-Za-z0-9_+/=])AIza[0-9A-Za-z_-]{35}(?![A-Za-z0-9_+/=])/,
  },
  {
    name: 'GitHub Token',
    regex: /(?<![A-Za-z0-9_])(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}(?![A-Za-z0-9_])/,
  },
  {
    name: 'HuggingFace Token',
    regex: /(?<![A-Za-z0-9_])hf_[A-Za-z0-9]{20,}(?![A-Za-z0-9_])/,
  },
  {
    name: 'Stripe Key/Secret',
    regex: /(?<![A-Za-z0-9_])(?:sk_live_|sk_test_|whsec_)[A-Za-z0-9]{16,}(?![A-Za-z0-9_])/,
  },
  {
    name: 'Resend API Key',
    regex: /(?<![A-Za-z0-9_])re_(?=[A-Za-z0-9_]{16,})(?=[A-Za-z0-9_]*[A-Z0-9])[A-Za-z0-9_]+(?![A-Za-z0-9_])/,
  },
  {
    name: 'Private Key',
    regex: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/,
  },
  {
    name: 'Telegram Bot Token',
    regex: /(?<![A-Za-z0-9_])\d{8,10}:AA[A-Za-z0-9_-]{30,}(?![A-Za-z0-9_])/,
  },
  {
    name: 'Hardcoded Password',
    regex: /(?:^|[\s{,])(?:password|passwd|ssh_password|admin_password|db_password|POSTGRES_PASSWORD)\s*[:=]\s*(['"])(?!\$\{)(?!<)(?!YOUR_)(?!\*{3,})(?!pass123\1)(?!password123\1)(?!changeme\1)(?!example\1)(?!\s*$)[^'"\r\n]{6,}\1/i,
  },
];

function getTargetFiles() {
  const gitArgs = isStaged
    ? ['diff', '--cached', '--name-only', '--diff-filter=ACM', '-z']
    : ['ls-files', '-z'];

  const raw = execFileSync('git', gitArgs, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });

  return raw
    .split('\0')
    .filter(Boolean)
    .map((file) => file.replace(/\\/g, '/'));
}

function readFileBuffer(relPath) {
  if (isStaged) {
    return execFileSync('git', ['show', `:${relPath}`], {
      cwd: REPO_ROOT,
      maxBuffer: 20 * 1024 * 1024,
    });
  }

  const fullPath = path.join(REPO_ROOT, relPath);
  if (!fs.existsSync(fullPath)) return null;
  const stat = fs.statSync(fullPath);
  if (!stat.isFile()) return null;
  return fs.readFileSync(fullPath);
}

function shouldSkip(relPath) {
  return SKIP_PATH_PATTERNS.some((pattern) => pattern.test(relPath));
}

function isBinary(buffer) {
  return buffer.subarray(0, 8192).includes(0);
}

function scan() {
  const files = getTargetFiles();
  const findings = [];
  let scannedCount = 0;

  for (const relPath of files) {
    if (shouldSkip(relPath)) continue;

    const buffer = readFileBuffer(relPath);
    if (!buffer || isBinary(buffer)) continue;

    scannedCount++;
    const lines = buffer.toString('utf8').split(/\r?\n/);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.includes('secret-scan:ignore')) continue;

      for (const rule of RULES) {
        if (rule.regex.test(line)) {
          findings.push({
            file: relPath,
            line: i + 1,
            rule: rule.name,
          });
        }
      }
    }
  }

  const scope = isStaged ? 'staged' : 'tracked';
  if (findings.length > 0) {
    console.error(`❌ Secret scan failed (${findings.length} finding(s) across ${scannedCount} ${scope} files):`);
    for (const f of findings) {
      console.error(`  - ${f.file}:${f.line} [${f.rule}]`);
    }
    console.error('\nRemove hardcoded secrets and use environment variables before committing.');
    process.exit(1);
  }

  console.log(`✅ Secret scan passed (${scannedCount} ${scope} files checked, 0 findings).`);
}

scan();

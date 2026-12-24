#!/usr/bin/env node
'use strict';
const fs = require('fs');
const { Client } = require('pg');

function askHidden(prompt) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) return reject(new Error('NO_TTY'));
    process.stdout.write(prompt);
    process.stdin.setRawMode(true); process.stdin.resume(); process.stdin.setEncoding('utf8');
    let s = '';
    const onData = (ch) => {
      for (const c of ch) {
        if (c === '\r' || c === '\n') { process.stdin.setRawMode(false); process.stdin.pause(); process.stdin.off('data', onData); process.stdout.write('\n'); return resolve(s); }
        if (c === '\u0003') { process.stdin.setRawMode(false); return reject(new Error('CANCELLED')); }
        if (c === '\u007f' || c === '\b') s = s.slice(0, -1); else s += c;
      }
    };
    process.stdin.on('data', onData);
  });
}

(async () => {
  let pw = null, c = null;
  try {
    const envPath = '/opt/getxo-sailing/.env';
    const envText = fs.readFileSync(envPath, 'utf8');
    if (/^DATABASE_URL=/m.test(envText)) throw new Error('DATABASE_URL already exists in .env');
    const ca = fs.readFileSync('/opt/getxo-sailing/certs/prod-ca-2021.crt', 'utf8');
    pw = await askHidden('Supabase DB password (hidden): ');
    if (!pw) throw new Error('EMPTY_PASSWORD');
    const uri = `postgresql://postgres.xbledhifomblirxurtyv:${encodeURIComponent(pw)}@aws-1-eu-west-1.pooler.supabase.com:5432/postgres`;
    c = new Client({
      connectionString: uri,
      ssl: { rejectUnauthorized: true, ca },
      connectionTimeoutMillis: 10000
    });
    await c.connect();
    pw = null;
    const sock = c.connection && c.connection.stream;
    const r = await c.query('SELECT current_database() db, current_user usr');
    console.log('CONNECTION_OK:', r.rows[0], 'encrypted:', !!(sock && sock.encrypted), 'proto:', sock && sock.getProtocol(), 'cipher:', sock && sock.getCipher().name);
    const tmp = envPath + '.tmp';
    const sep = envText.endsWith('\n') ? '' : '\n';
    fs.writeFileSync(tmp, envText + sep + `DATABASE_URL="${uri}"\n`, { mode: 0o600 });
    fs.renameSync(tmp, envPath);
    console.log('ENV_UPDATED_OK (600 root:root)');
  } catch (e) {
    console.error('FAILED:', e.code || e.message);
    process.exitCode = 1;
  } finally {
    pw = null;
    if (c) { try { await c.end(); } catch (_) {} }
  }
})();

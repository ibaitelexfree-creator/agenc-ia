// PHASE 05C.4 POST-EXECUTION VERIFIER (READ-ONLY). NOT to be run before the SQL execution is authorized and done.
'use strict';
const fs = require('fs');
const SQL_PATH = '/tmp/PHASE_05C4_POST_VERIFY.sql';
const RESULT_PATH = '/tmp/phase05c4-postverify.json';
const DRY = process.argv.includes('--dry-run');

const text = fs.readFileSync(SQL_PATH, 'utf8').replace(/--[^\r\n]*/g, '');
const stmts = text.split(';').map(s => s.trim()).filter(Boolean);
if (!stmts.every(s => /^(SELECT|WITH)\b/i.test(s))) { console.error('REFUSED: non-SELECT statement found'); process.exit(2); }
if (DRY) { console.log('DRY_RUN_OK: ' + stmts.length + ' read-only statements, no connection made'); process.exit(0); }

function askHidden(prompt) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) return reject(new Error('NO_TTY'));
    process.stdout.write(prompt);
    process.stdin.setRawMode(true); process.stdin.resume(); process.stdin.setEncoding('utf8');
    let s = '';
    const onData = (ch) => { for (const c of ch) {
      if (c === '\r' || c === '\n') { process.stdin.setRawMode(false); process.stdin.pause(); process.stdin.off('data', onData); process.stdout.write('\n'); return resolve(s); }
      if (c === '\u0003') { process.stdin.setRawMode(false); return reject(new Error('CANCELLED')); }
      if (c === '\u007f' || c === '\b') s = s.slice(0, -1); else s += c; } };
    process.stdin.on('data', onData);
  });
}
(async () => {
  const { Client } = require('pg'); let pw = null, c = null; const out = { ts: new Date().toISOString(), results: [] };
  try {
    pw = await askHidden('Supabase DB password (hidden): '); if (!pw) throw new Error('EMPTY_PASSWORD_NOT_SENT');
    c = new Client({ host: 'aws-1-eu-west-1.pooler.supabase.com', port: 5432, database: 'postgres', user: 'postgres.xbledhifomblirxurtyv', password: pw, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 10000, statement_timeout: 15000 });
    await c.connect(); pw = null; out.auth = 'AUTHENTICATION SUCCESSFUL';
    await c.query('BEGIN READ ONLY');
    for (let i = 0; i < stmts.length; i++) {
      try { out.results.push({ q: i + 1, rows: (await c.query(stmts[i])).rows }); } catch (e) { out.results.push({ q: i + 1, error: e.code || e.message }); await c.query('ROLLBACK'); await c.query('BEGIN READ ONLY'); }
    }
    await c.query('ROLLBACK');
  } catch (e) { out.auth = out.auth || 'CONNECTION ERROR'; out.error = e.code || e.message; }
  finally { pw = null; if (c) { try { await c.end(); } catch (_) {} } fs.writeFileSync(RESULT_PATH, JSON.stringify(out, null, 2), { mode: 0o600 }); console.log('RESULT: ' + out.auth + (out.error ? ' (' + out.error + ')' : '')); }
})();

#!/usr/bin/env node
// PHASE 05C.4 ONE-SHOT RUNNER for PHASE_05C3_FINAL_v3.sql
// Usage:  node phase05c4-runner.js --dry-run     (no password, no network, no pg)
//         node phase05c4-runner.js               (interactive hidden password; EXECUTES the SQL once)
// Only the file whose SHA-256 equals EXPECTED_SQL_SHA256 can ever be executed.
'use strict';
const fs = require('fs');
const crypto = require('crypto');

const EXPECTED_SQL_SHA256 = 'ce4526fcf6b0f8e6273a414c5688e0255089d38f9658565b85f2669330b3446c';
const SQL_PATH = '/tmp/PHASE_05C3_FINAL_v3.sql';
const RESULT_PATH = '/tmp/phase05c4-run-result.json';
const CONN = { host: 'aws-1-eu-west-1.pooler.supabase.com', port: 5432, database: 'postgres', user: 'postgres.xbledhifomblirxurtyv' };

const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
// --sql-path exists ONLY to test the hash guard in dry-run; it is rejected for real execution.
const spIdx = args.indexOf('--sql-path');
const sqlPath = spIdx >= 0 ? args[spIdx + 1] : SQL_PATH;
if (spIdx >= 0 && !DRY) { console.error('REFUSED: --sql-path is only allowed with --dry-run'); process.exit(2); }

const out = { ts: new Date().toISOString(), mode: DRY ? 'DRY_RUN' : 'EXECUTE', sqlPath, steps: [], committed: false };
const step = (name, ok, detail) => { out.steps.push({ name, ok, detail }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' :: ' + detail : '')); if (!ok) throw new Error('STEP_FAILED: ' + name); };

function stripComments(sql) { return sql.replace(/--[^\r\n]*/g, ''); }

function staticChecks(sql) {
  const raw = Buffer.from(sql);
  const sha = crypto.createHash('sha256').update(raw).digest('hex');
  out.sqlSha256 = sha; out.sqlBytes = raw.length;
  step('SQL SHA-256 equals approved hash', sha === EXPECTED_SQL_SHA256, sha.slice(0, 16) + '...');
  const body = stripComments(sql);
  step('exactly one BEGIN and one COMMIT', (body.match(/^\s*BEGIN;/gm) || []).length === 1 && (body.match(/^\s*COMMIT;/gm) || []).length === 1);
  step('no ROLLBACK/SAVEPOINT in executable text', !/\b(ROLLBACK|SAVEPOINT)\b/i.test(body));
  step('no destructive top-level statements (DROP/DELETE/UPDATE/TRUNCATE/INSERT)', !/^\s*(DROP|DELETE|UPDATE|TRUNCATE|INSERT)\b/im.test(body));
  step('no extension/role/database/system changes', !/\b(CREATE\s+EXTENSION|CREATE\s+ROLE|ALTER\s+ROLE|ALTER\s+DATABASE|ALTER\s+SYSTEM|ALTER\s+DEFAULT\s+PRIVILEGES|CREATE\s+SCHEMA|DROP\s+SCHEMA)\b/i.test(body));
  step('no policies created', !/\bCREATE\s+POLICY\b/i.test(body));
  step('no GRANT to PUBLIC/anon/authenticated', !/\bGRANT\b[^;]*\bTO\b[^;]*\b(PUBLIC|anon|authenticated)\b/i.test(body));
  const targets = [...body.matchAll(/\b(?:CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS|ALTER\s+TABLE|COMMENT\s+ON\s+TABLE|REVOKE\s+ALL\s+ON\s+TABLE|GRANT\s+\w+\s+ON\s+TABLE|ON)\s+(public\.[a-z_]+)/gi)].map(m => m[1].toLowerCase());
  const allowed = new Set(['public.api_cache', 'public.weather_history']);
  step('every DDL/GRANT target is one of the 2 new tables', targets.length > 0 && targets.every(t => allowed.has(t)), [...new Set(targets)].join(','));
  step('MAINTAIN is verified in the post-check', (body.match(/'MAINTAIN'/g) || []).length === 2);
  step('SET LOCAL lock_timeout and statement_timeout present', /SET LOCAL lock_timeout/i.test(body) && /SET LOCAL statement_timeout/i.test(body));
  step('no password/secret-like content in SQL', !/(password|secret|api[_-]?key|token)\s*[=:]/i.test(body));
}

function askHidden(prompt) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) return reject(new Error('NO_TTY: hidden prompt impossible'));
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
  const redact = (m) => { let t = String(m); if (pw) t = t.split(pw).join('***'); return t.replace(/postgres(ql)?:\/\/[^\s]+/gi, '[conn-redacted]'); };
  try {
    const sql = fs.readFileSync(sqlPath, 'utf8');
    staticChecks(sql);
    if (DRY) { out.result = 'DRY_RUN_OK (no password asked, no network, no pg module loaded, nothing executed)'; console.log('\n' + out.result); return; }

    pw = await askHidden('Supabase DB password (hidden): ');
    step('password captured (non-empty)', !!pw);
    const { Client } = require('pg');
    c = new Client({ ...CONN, password: pw, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 10000, statement_timeout: 40000 });
    await c.connect(); pw = null; delete process.env.PGPASSWORD;
    const id = (await c.query("SELECT current_database() db, current_user usr, version() ver, (SELECT count(*)::int FROM information_schema.tables WHERE table_schema='public' AND table_name IN ('weather_logs','processed_weather_alerts','cursos','reservas_alquiler','profiles')) fp, to_regclass('public.api_cache')::text a, to_regclass('public.weather_history')::text w, (SELECT count(*)::int FROM pg_stat_activity WHERE wait_event_type='Lock' AND datname=current_database()) blocked, pg_is_in_recovery() rec, (SELECT ssl FROM pg_stat_ssl WHERE pid=pg_backend_pid()) ssl")).rows[0];
    const tlsSock = c.connection && c.connection.stream; const tlsOk = !!(tlsSock && tlsSock.encrypted === true); const cipher = tlsOk && typeof tlsSock.getCipher === 'function' ? tlsSock.getCipher().name : null; const proto = tlsOk && typeof tlsSock.getProtocol === 'function' ? tlsSock.getProtocol() : null; step('client-to-pooler TLS is active (TLSSocket)', tlsOk, (proto || '') + ' ' + (cipher || '') + ' (backend pg_stat_ssl=' + id.ssl + ')');
    step('database is postgres', id.db === 'postgres');
    step('user is postgres', id.usr === 'postgres');
    step('PostgreSQL 17.x', /^PostgreSQL 17\./.test(id.ver), id.ver.split(' ').slice(0, 2).join(' '));
    step('project fingerprint (5 known Getxo tables present)', id.fp === 5, 'found ' + id.fp + '/5');
    step('not a read-only replica', id.rec === false);
    step('api_cache absent', id.a === null);
    step('weather_history absent', id.w === null);
    step('no sessions waiting on locks', id.blocked === 0);

    console.log('\nEXECUTING approved SQL in ONE transaction ...');
    out.executedAt = new Date().toISOString();
    try {
      await c.query(sql);
      out.committed = true; console.log('SQL finished without error (COMMIT statement reached).');
    } catch (e) {
      out.error = { code: e.code || null, message: redact(e.message).slice(0, 400) };
      try { await c.query('ROLLBACK'); } catch (_) {}
      console.log('SQL FAILED: ' + (out.error.code || '') + ' ' + out.error.message + '\nTransaction rolled back; COMMIT did NOT occur.');
    }
    const post = (await c.query("SELECT to_regclass('public.api_cache')::text a, to_regclass('public.weather_history')::text w, txid_current_if_assigned() tx")).rows[0];
    out.afterState = { api_cache: post.a, weather_history: post.w, open_transaction: post.tx !== null };
    out.committed = out.committed && post.a !== null && post.w !== null && post.tx === null;
    if (!out.error && !out.committed) out.error = { code: 'STATE', message: 'SQL returned without error but state does not show committed tables' };
    out.result = out.committed ? 'COMMITTED' : 'NOT COMMITTED (rolled back)';
    console.log('\nRESULT: ' + out.result);
  } catch (e) {
    out.error = out.error || { code: e.code || null, message: redact(e.message).slice(0, 400) };
    out.result = out.result || 'ABORTED BEFORE EXECUTION: ' + out.error.message;
    console.log('\nRESULT: ' + out.result);
    process.exitCode = 1;
  } finally {
    pw = null; delete process.env.PGPASSWORD;
    if (c) { try { await c.end(); } catch (_) {} }
    if (!DRY) { try { fs.writeFileSync(RESULT_PATH, JSON.stringify(out, null, 2), { mode: 0o600 }); } catch (_) {} }
  }
})();

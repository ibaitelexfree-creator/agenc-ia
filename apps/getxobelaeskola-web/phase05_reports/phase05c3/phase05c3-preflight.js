// PHASE 05C.3 READ-ONLY PRE-FLIGHT. Hidden password prompt, memory only. SELECT/catalog queries inside BEGIN READ ONLY. No DDL/DML.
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

const Q = {
  identity: "SELECT current_database() db, current_user usr, version() ver, now() server_time",
  roles: "SELECT rolname, rolsuper, rolbypassrls, rolcanlogin FROM pg_roles WHERE rolname IN ('postgres','anon','authenticated','service_role','authenticator','supabase_admin') ORDER BY 1",
  role_memberships: "SELECT r.rolname member, g.rolname member_of FROM pg_auth_members m JOIN pg_roles r ON r.oid=m.member JOIN pg_roles g ON g.oid=m.roleid WHERE r.rolname IN ('postgres','service_role','anon','authenticated') ORDER BY 1,2",
  default_acl: "SELECT pg_get_userbyid(d.defaclrole) creator, n.nspname sch, d.defaclobjtype objtype, d.defaclacl::text acl FROM pg_default_acl d LEFT JOIN pg_namespace n ON n.oid=d.defaclnamespace ORDER BY 1,2,3",
  targets_absent: "SELECT to_regclass('public.api_cache')::text api_cache, to_regclass('public.weather_history')::text weather_history",
  create_privs: "SELECT has_schema_privilege(current_user,'public','CREATE') create_in_public, has_schema_privilege(current_user,'public','USAGE') usage_public, has_database_privilege(current_user,current_database(),'CREATE') db_create",
  gen_random_uuid: "SELECT count(*)::int n FROM pg_proc WHERE proname='gen_random_uuid'",
  event_triggers: "SELECT evtname, evtevent, evtenabled FROM pg_event_trigger ORDER BY 1",
  other_sessions: "SELECT state, wait_event_type, count(*)::int n, max(now()-xact_start)::text oldest_xact FROM pg_stat_activity WHERE datname=current_database() AND pid<>pg_backend_pid() GROUP BY 1,2 ORDER BY 3 DESC",
  blocked_sessions: "SELECT count(*)::int n FROM pg_stat_activity WHERE wait_event_type='Lock' AND datname=current_database()",
  long_idle_in_tx: "SELECT count(*)::int n FROM pg_stat_activity WHERE state='idle in transaction' AND now()-xact_start > interval '1 minute' AND datname=current_database()",
  locks_on_public: "SELECT mode, count(*)::int n FROM pg_locks l JOIN pg_class c ON c.oid=l.relation JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND l.pid<>pg_backend_pid() GROUP BY 1 ORDER BY 2 DESC",
  // WEAK indicators only: they do NOT prove a usable backup/PITR.
  wal_settings: "SELECT name, setting FROM pg_settings WHERE name IN ('wal_level','archive_mode','archive_command') ORDER BY 1",
  archiver: "SELECT archived_count, last_archived_time, last_archived_wal, failed_count, last_failed_time FROM pg_stat_archiver",
};

(async () => {
  let pw = null, c = null; const out = { ts: new Date().toISOString() };
  try {
    pw = await askHidden('Supabase DB password (hidden): ');
    if (!pw) throw new Error('EMPTY_PASSWORD_NOT_SENT');
    c = new Client({ host: 'aws-1-eu-west-1.pooler.supabase.com', port: 5432, database: 'postgres', user: 'postgres.xbledhifomblirxurtyv', password: pw, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 10000, statement_timeout: 15000 });
    await c.connect(); pw = null; out.auth = 'AUTHENTICATION SUCCESSFUL';
    await c.query('BEGIN READ ONLY');
    for (const [k, sql] of Object.entries(Q)) {
      try { out[k] = (await c.query(sql)).rows; } catch (e) { out[k] = { error: e.code || e.message }; await c.query('ROLLBACK'); await c.query('BEGIN READ ONLY'); }
    }
    await c.query('ROLLBACK');
  } catch (e) {
    out.auth = out.auth || (e.code === '28P01' ? 'AUTHENTICATION FAILED' : 'CONNECTION ERROR'); out.error = e.code || e.message;
  } finally {
    pw = null; delete process.env.PGPASSWORD;
    if (c) { try { await c.end(); } catch (_) {} }
    fs.writeFileSync('/tmp/phase05c3-preflight.json', JSON.stringify(out, null, 2), { mode: 0o600 });
    console.log('RESULT: ' + out.auth + (out.error ? ' (' + out.error + ')' : ''));
  }
})();

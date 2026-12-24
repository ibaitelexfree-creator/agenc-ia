// PHASE 05C.1 READ-ONLY inspection of public.weather_logs and public.processed_weather_alerts.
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

const T = "('weather_logs','processed_weather_alerts')";
const Q = {
  rels: `SELECT n.nspname sch, c.relname, c.relkind, pg_get_userbyid(c.relowner) owner, c.relrowsecurity rls, c.relforcerowsecurity force_rls, c.reltuples::bigint est_rows FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relname IN ${T}`,
  columns: `SELECT table_name, ordinal_position, column_name, data_type, udt_name, is_nullable, column_default, is_identity, is_generated FROM information_schema.columns WHERE table_schema='public' AND table_name IN ${T} ORDER BY 1,2`,
  constraints: `SELECT conrelid::regclass::text tbl, conname, contype, pg_get_constraintdef(oid) def FROM pg_constraint WHERE conrelid IN (SELECT oid FROM pg_class WHERE relname IN ${T}) ORDER BY 1,2`,
  incoming_fk: `SELECT conrelid::regclass::text referencing_tbl, conname, pg_get_constraintdef(oid) def FROM pg_constraint WHERE contype='f' AND confrelid IN (SELECT oid FROM pg_class WHERE relname IN ${T})`,
  indexes: `SELECT tablename, indexname, indexdef FROM pg_indexes WHERE schemaname='public' AND tablename IN ${T} ORDER BY 1,2`,
  policies: `SELECT tablename, policyname, permissive, roles, cmd, qual, with_check FROM pg_policies WHERE tablename IN ${T} ORDER BY 1,2`,
  privileges: `SELECT c.relname, has_table_privilege(current_user,c.oid,'SELECT') sel, has_table_privilege(current_user,c.oid,'INSERT') ins, has_table_privilege(current_user,c.oid,'UPDATE') upd, has_table_privilege(current_user,c.oid,'DELETE') del FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname IN ${T}`,
  grants: `SELECT table_name, grantee, privilege_type FROM information_schema.role_table_grants WHERE table_schema='public' AND table_name IN ${T} ORDER BY 1,2,3`,
  triggers: `SELECT event_object_table, trigger_name, event_manipulation, action_timing FROM information_schema.triggers WHERE event_object_schema='public' AND event_object_table IN ${T}`,
  role: `SELECT rolname, rolbypassrls, rolsuper FROM pg_roles WHERE rolname=current_user`,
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
    for (const t of ['weather_logs', 'processed_weather_alerts']) {
      try { out['count_' + t] = (await c.query(`SELECT count(*)::int n, min(1) FROM public."${t}"`)).rows[0].n; } catch (e) { out['count_' + t] = { error: e.code }; await c.query('ROLLBACK'); await c.query('BEGIN READ ONLY'); }
    }
    await c.query('ROLLBACK');
  } catch (e) {
    out.auth = out.auth || (e.code === '28P01' ? 'AUTHENTICATION FAILED' : 'CONNECTION ERROR'); out.error = e.code || e.message;
  } finally {
    pw = null; delete process.env.PGPASSWORD;
    if (c) { try { await c.end(); } catch (_) {} }
    fs.writeFileSync('/tmp/phase05c1-result.json', JSON.stringify(out, null, 2), { mode: 0o600 });
    console.log('RESULT: ' + out.auth + (out.error ? ' (' + out.error + ')' : ''));
  }
})();

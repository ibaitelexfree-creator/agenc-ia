// PHASE 05B one-shot READ-ONLY audit. Password is read via hidden TTY prompt, kept in memory only.
const fs = require('fs');
const { Client } = require('pg');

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

const QUERIES = {
  identity: "SELECT current_database() db, current_user usr, current_schema() sch, current_setting('search_path') sp, version() ver",
  schemas: "SELECT schema_name FROM information_schema.schemata WHERE schema_name NOT LIKE 'pg_%' AND schema_name<>'information_schema' ORDER BY 1",
  appTables: "SELECT table_schema, table_name, table_type FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog','information_schema','auth','storage','realtime','supabase_functions','extensions','graphql','graphql_public','pgbouncer','vault','net','cron','pgsodium','pgsodium_masks','supabase_migrations') ORDER BY 1,2",
  targets: "SELECT n.nspname sch, c.relname, c.relkind, pg_get_userbyid(c.relowner) owner, c.relrowsecurity rls, c.relforcerowsecurity force_rls FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relname IN ('api_cache','weather_history') ORDER BY 1,2",
  columns: "SELECT table_schema, table_name, column_name, data_type, is_nullable, column_default, ordinal_position FROM information_schema.columns WHERE table_name IN ('api_cache','weather_history') ORDER BY 1,2,ordinal_position",
  constraints: "SELECT conrelid::regclass::text tbl, conname, contype, pg_get_constraintdef(oid) def FROM pg_constraint WHERE conrelid IN (SELECT c.oid FROM pg_class c WHERE c.relname IN ('api_cache','weather_history')) ORDER BY 1,2",
  indexes: "SELECT schemaname, tablename, indexname, indexdef FROM pg_indexes WHERE tablename IN ('api_cache','weather_history') ORDER BY 1,2,3",
  privileges: "SELECT n.nspname sch, c.relname, has_schema_privilege(current_user,n.nspname,'USAGE') usage_schema, has_table_privilege(current_user,c.oid,'SELECT') sel, has_table_privilege(current_user,c.oid,'INSERT') ins, has_table_privilege(current_user,c.oid,'UPDATE') upd, has_table_privilege(current_user,c.oid,'DELETE') del FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relname IN ('api_cache','weather_history') AND c.relkind IN ('r','p','v')",
  rolemeta: "SELECT rolname, rolbypassrls, rolsuper FROM pg_roles WHERE rolname=current_user",
  policies: "SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check FROM pg_policies WHERE tablename IN ('api_cache','weather_history') ORDER BY 1,2,3",
  migrations: "SELECT version, name FROM supabase_migrations.schema_migrations ORDER BY version DESC LIMIT 15",
};

(async () => {
  let pw = null, c = null; const out = { ts: new Date().toISOString() };
  try {
    pw = await askHidden('Supabase DB password (hidden): ');
    if (!pw) throw new Error('EMPTY_PASSWORD_NOT_SENT');
    c = new Client({ host: 'aws-1-eu-west-1.pooler.supabase.com', port: 5432, database: 'postgres', user: 'postgres.xbledhifomblirxurtyv', password: pw, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 10000, statement_timeout: 15000 });
    await c.connect(); pw = null; out.auth = 'AUTHENTICATION SUCCESSFUL';
    await c.query('BEGIN READ ONLY');
    for (const [k, sql] of Object.entries(QUERIES)) {
      try { out[k] = (await c.query(sql)).rows; } catch (e) { out[k] = { error: e.code || e.message }; await c.query('ROLLBACK'); await c.query('BEGIN READ ONLY'); }
    }
    for (const t of (out.targets || []).filter(r => r.relkind === 'r' || r.relkind === 'p')) {
      const q = `"${t.sch}"."${t.relname}"`;
      try { out['count_' + t.relname] = (await c.query(`SELECT count(*)::int n FROM ${q}`)).rows[0].n; } catch (e) { out['count_' + t.relname] = { error: e.code }; await c.query('ROLLBACK'); await c.query('BEGIN READ ONLY'); }
      if (t.relname === 'api_cache') {
        try { out.cache_keys = (await c.query(`SELECT key FROM ${q} WHERE key IN ('weather_current','euskalmet_alerts','aemet_coastal_forecast','sea_state')`)).rows.map(r => r.key); } catch (e) { out.cache_keys = { error: e.code }; await c.query('ROLLBACK'); await c.query('BEGIN READ ONLY'); }
      }
      if (t.relname === 'weather_history') {
        try { out.wh_dupes = (await c.query(`SELECT count(*)::int groups, coalesce(sum(n-1),0)::int extra FROM (SELECT station, "timestamp", count(*) n FROM ${q} GROUP BY 1,2 HAVING count(*)>1) d`)).rows[0]; } catch (e) { out.wh_dupes = { error: e.code }; await c.query('ROLLBACK'); await c.query('BEGIN READ ONLY'); }
      }
    }
    await c.query('ROLLBACK');
  } catch (e) {
    out.auth = out.auth || (e.code === '28P01' ? 'AUTHENTICATION FAILED' : 'CONNECTION ERROR'); out.error = e.code || e.message;
  } finally {
    pw = null; delete process.env.PGPASSWORD;
    if (c) { try { await c.end(); } catch (_) {} }
    fs.writeFileSync('/tmp/phase05b-oneshot-result.json', JSON.stringify(out, null, 2), { mode: 0o600 });
    console.log('RESULT: ' + out.auth + (out.error ? ' (' + out.error + ')' : ''));
  }
})();

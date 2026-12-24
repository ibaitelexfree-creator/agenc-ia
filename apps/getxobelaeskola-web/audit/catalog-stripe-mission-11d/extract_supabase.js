const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const PROJECT_REF = 'wdxdxwwnvaekpttvchpy';
const SUPABASE_URL = `https://${PROJECT_REF}.supabase.co`;
const OUT_DIR = __dirname;

// Strictly commercial/catalog table candidates; never query personal/customer tables
const PERSONAL_TABLES = new Set([
  'profiles', 'users', 'inscriptions', 'reservas', 'bookings', 'payments',
  'orders', 'notifications', 'audit_logs', 'messages', 'forum_questions',
  'forum_answers', 'logbook', 'evaluations', 'certificates'
]);

function getServiceKey() {
  const raw = execSync(`supabase projects api-keys --project-ref ${PROJECT_REF} -o json`, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  });
  const keys = JSON.parse(raw);
  const keyObj = keys.find(k => k.name === 'service_role') || keys.find(k => k.name === 'anon');
  if (!keyObj || !keyObj.api_key) {
    throw new Error('Could not resolve API key for project ' + PROJECT_REF);
  }
  return { key: keyObj.api_key, role: keyObj.name };
}

async function fetchJson(url, apiKey) {
  const res = await fetch(url, {
    method: 'GET',
    headers: {
      apikey: apiKey,
      Authorization: `Bearer ${apiKey}`,
      Accept: 'application/json'
    }
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, ok: res.ok, data };
}

async function fetchAllRows(table, apiKey) {
  const rows = [];
  const pageSize = 500;
  let offset = 0;
  while (true) {
    const url = `${SUPABASE_URL}/rest/v1/${encodeURIComponent(table)}?select=*&limit=${pageSize}&offset=${offset}`;
    const res = await fetchJson(url, apiKey);
    if (!res.ok) {
      return { status: 'ERROR', httpStatus: res.status, error: res.data, rows: [] };
    }
    if (!Array.isArray(res.data)) {
      return { status: 'ERROR', httpStatus: res.status, error: 'Non-array response', rows: [] };
    }
    rows.push(...res.data);
    if (res.data.length < pageSize) break;
    offset += pageSize;
  }
  return {
    status: rows.length === 0 ? 'VERIFIED_EMPTY' : 'POPULATED',
    httpStatus: 200,
    count: rows.length,
    rows
  };
}

function toCsv(rows) {
  if (!rows.length) return 'source_table,id,name,price,currency,status\n';
  const headers = ['source_table', 'id', 'name', 'slug', 'price', 'currency', 'status', 'active', 'description'];
  const esc = v => {
    if (v === null || v === undefined) return '';
    const s = String(v).replace(/"/g, '""');
    return /[",\n\r]/.test(s) ? `"${s}"` : s;
  };
  const lines = [headers.join(',')];
  for (const r of rows) {
    lines.push(headers.map(h => esc(r[h])).join(','));
  }
  return lines.join('\n') + '\n';
}

async function main() {
  const { key, role } = getServiceKey();
  const schemaRes = await fetchJson(`${SUPABASE_URL}/rest/v1/`, key);
  if (!schemaRes.ok || !schemaRes.data || !schemaRes.data.paths) {
    throw new Error(`Failed to fetch OpenAPI schema: HTTP ${schemaRes.status}`);
  }

  const allTables = Object.keys(schemaRes.data.paths)
    .filter(p => p.startsWith('/') && p.length > 1 && !p.startsWith('/rpc/'))
    .map(p => p.slice(1));

  const commercialKeywords = ['curso', 'course', 'edicion', 'edition', 'bono', 'bonus', 'variant', 'rental', 'alquiler', 'tarifa', 'price', 'product', 'membership', 'experiencia', 'experience', 'catalogo', 'catalog'];
  const targetTables = allTables.filter(t => !PERSONAL_TABLES.has(t.toLowerCase()) && commercialKeywords.some(kw => t.toLowerCase().includes(kw)));

  const results = {};
  const flatCsvRows = [];

  for (const table of targetTables) {
    const res = await fetchAllRows(table, key);
    results[table] = {
      status: res.status,
      httpStatus: res.httpStatus,
      count: res.rows.length,
      error: res.error || null,
      rows: res.rows
    };
    for (const row of res.rows) {
      flatCsvRows.push({
        source_table: table,
        id: row.id ?? '',
        name: row.nombre_es ?? row.nombre ?? row.name ?? row.titulo ?? row.title ?? '',
        slug: row.slug ?? '',
        price: row.precio ?? row.price ?? row.precio_base ?? row.amount ?? '',
        currency: row.moneda ?? row.currency ?? 'EUR',
        status: row.estado ?? row.status ?? '',
        active: row.activo ?? row.active ?? '',
        description: row.descripcion_es ?? row.descripcion ?? row.description ?? ''
      });
    }
  }

  const output = {
    mission: 'MISSION_11D',
    project_ref: PROJECT_REF,
    supabase_url: SUPABASE_URL,
    auth_role_used: role,
    extracted_at: new Date().toISOString(),
    all_discovered_tables: allTables,
    queried_commercial_tables: targetTables,
    tables: results
  };

  fs.writeFileSync(path.join(OUT_DIR, 'MISSION_11D_SUPABASE_CATALOG.json'), JSON.stringify(output, null, 2));
  fs.writeFileSync(path.join(OUT_DIR, 'MISSION_11D_SUPABASE_CATALOG.csv'), toCsv(flatCsvRows));

  console.log('Discovered tables:', allTables.length);
  console.log('Queried commercial tables:', targetTables.join(', '));
  for (const [t, info] of Object.entries(results)) {
    console.log(`- ${t}: ${info.status} (${info.count} rows)`);
  }
}

main().catch(err => {
  console.error('ERROR:', err.message);
  process.exit(1);
});

// run_g6_g8.mjs: Runner reproducible de concurrencia real G6/G8 (NO ejecutar sin PostgreSQL 15 desechable autorizado)
import fs from 'node:fs';
import path from 'node:path';
import { Client } from 'pg';

const pgUrl = process.env.SEC03_TEST_PG_URL;
if (!pgUrl) {
  console.error('ERROR: Define SEC03_TEST_PG_URL apuntando a una instancia PostgreSQL 15 desechable.');
  process.exit(1);
}

// Guardas estrictas contra Production, DEVELOP y contenedores protegidos
const forbiddenPatterns = [
  'supabase.co',
  'wdxdxwwnvaekpttvchpy',
  'xbledhifomblirxurtyv',
  ':54322',
  ':54329',
];
for (const pat of forbiddenPatterns) {
  if (pgUrl.includes(pat)) {
    console.error(`BLOCKED: SEC03_TEST_PG_URL contiene patrón prohibido (${pat}).`);
    process.exit(1);
  }
}

const parsed = new URL(pgUrl);
if (!['localhost', '127.0.0.1'].includes(parsed.hostname)) {
  console.error(`BLOCKED: Solo se permite localhost/127.0.0.1, recibido: ${parsed.hostname}`);
  process.exit(1);
}

const ALLOWED_PORTS = ['54399'];
if (!ALLOWED_PORTS.includes(parsed.port)) {
  console.error(`BLOCKED: Puerto no autorizado (${parsed.port || 'default'}). Permitidos: ${ALLOWED_PORTS.join(', ')}`);
  process.exit(1);
}

if (parsed.pathname !== '/sec03_test') {
  console.error(`BLOCKED: La base de datos debe ser /sec03_test, recibido: ${parsed.pathname}`);
  process.exit(1);
}

const sslMode = parsed.searchParams.get('sslmode');
const sslParam = parsed.searchParams.get('ssl');
if ((sslMode && sslMode !== 'disable') || (sslParam && sslParam !== 'false')) {
  console.error('BLOCKED: SSL/TLS remoto no permitido en el harness local desechable.');
  process.exit(1);
}

const dir = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const migrationPath = path.resolve(dir, '../../supabase/migrations/20261224000003_sec03_evaluation_transactional_consistency.sql');

const EVAL_ID = '11111111-1111-1111-1111-111111111111';
const Q1 = '22222222-2222-2222-2222-222222222201';
const Q2 = '22222222-2222-2222-2222-222222222202';
const ALUMNO_A = '33333333-3333-3333-3333-33333333330a';
const ALUMNO_B = '33333333-3333-3333-3333-33333333330b';

function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`Timeout (${ms}ms) en: ${label}`)), ms)),
  ]);
}

async function expectPermissionDenied(client, role, sql, params, label) {
  await client.query('BEGIN');
  try {
    await client.query(`SET LOCAL ROLE ${role}`);
    await client.query(sql, params);
    throw new Error(`Se esperaba permission denied para ${role} en ${label}`);
  } catch (err) {
    if (err.code !== '42501') {
      throw err;
    }
  } finally {
    await client.query('ROLLBACK');
  }
}

async function waitForLockWait(observer, blockedPid, timeoutMs = 5000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const res = await observer.query(
      `SELECT wait_event_type, wait_event, state FROM pg_stat_activity WHERE pid = $1`,
      [blockedPid]
    );
    if (res.rows.length > 0 && res.rows[0].wait_event_type === 'Lock') {
      return res.rows[0];
    }
    await new Promise((r) => setTimeout(r, 25));
  }
  throw new Error(`Timeout (${timeoutMs}ms) esperando evidencia de bloqueo (wait_event_type='Lock') para PID ${blockedPid}`);
}

async function main() {
  const admin = new Client({ connectionString: pgUrl });
  await admin.connect();

  const intentoSubmit = '55555555-5555-5555-5555-555555555501';
  const intentoAutosave = '55555555-5555-5555-5555-555555555502';

  try {
    // Verificar versión PostgreSQL 15 y base de datos
    const verRes = await admin.query('SHOW server_version_num');
    const verNum = Number(verRes.rows[0].server_version_num);
    if (verNum < 150000 || verNum >= 160000) {
      throw new Error(`Se requiere PostgreSQL 15, detectado server_version_num=${verNum}`);
    }

    const dbRes = await admin.query('SELECT current_database() AS db');
    if (dbRes.rows[0].db !== 'sec03_test') {
      throw new Error(`Base de datos inesperada: ${dbRes.rows[0].db}`);
    }

    const existingTable = await admin.query(`SELECT to_regclass('public.intentos_evaluacion') AS t`);
    if (existingTable.rows[0].t !== null) {
      throw new Error('La base sec03_test no está limpia (public.intentos_evaluacion ya existe).');
    }

    // Bootstrap, esquema, migración y ownership mínimo (CREATE temporal con revocación garantizada)
    await admin.query(fs.readFileSync(path.join(dir, '01_bootstrap.sql'), 'utf8'));
    await admin.query(fs.readFileSync(path.join(dir, '02_schema_and_canonical.sql'), 'utf8'));
    await admin.query(fs.readFileSync(migrationPath, 'utf8'));
    await admin.query(`GRANT CREATE ON SCHEMA public TO sec03_rpc_owner`);
    try {
      await admin.query(`ALTER FUNCTION public.submit_intento_evaluacion(UUID, UUID, JSONB, INT) OWNER TO sec03_rpc_owner`);
      await admin.query(`ALTER FUNCTION public.merge_respuestas_autosave(UUID, UUID, JSONB, TIMESTAMPTZ) OWNER TO sec03_rpc_owner`);
    } finally {
      await admin.query(`REVOKE CREATE ON SCHEMA public FROM sec03_rpc_owner`);
    }
    await admin.query(fs.readFileSync(path.join(dir, '03_fixtures_and_assertions.sql'), 'utf8'));

    // Preparar intentos para pruebas de runtime (roles, identidad, concurrencia)
    await admin.query(
      `INSERT INTO public.profiles (id) VALUES ($1), ($2) ON CONFLICT (id) DO NOTHING`,
      [ALUMNO_A, ALUMNO_B]
    );
    await admin.query(
      `INSERT INTO public.evaluaciones (id, nota_aprobado) VALUES ($1, 70.00) ON CONFLICT (id) DO NOTHING`,
      [EVAL_ID]
    );
    await admin.query(
      `INSERT INTO public.preguntas (id, puntos, respuesta_correcta) VALUES ($1, 2, 'a'), ($2, 3, 'b') ON CONFLICT (id) DO NOTHING`,
      [Q1, Q2]
    );
    await admin.query(
      `INSERT INTO public.intentos_evaluacion (id, alumno_id, evaluacion_id, preguntas_json, respuestas_json)
       VALUES ($1, $2, $3, $4::jsonb, '{}'::jsonb), ($5, $2, $3, $4::jsonb, '{}'::jsonb)`,
      [intentoSubmit, ALUMNO_A, EVAL_ID, JSON.stringify([Q1, Q2]), intentoAutosave]
    );

    // 1. Pruebas de roles en runtime (anon, authenticated, service_role)
    const roleClient = new Client({ connectionString: pgUrl });
    await roleClient.connect();
    try {
      await expectPermissionDenied(roleClient, 'anon', `SELECT * FROM public.submit_intento_evaluacion($1, $2, '{}'::jsonb, 10)`, [intentoSubmit, ALUMNO_A], 'anon submit');
      await expectPermissionDenied(roleClient, 'anon', `SELECT public.merge_respuestas_autosave($1, $2, '{}'::jsonb, NOW())`, [intentoAutosave, ALUMNO_A], 'anon autosave');
      await expectPermissionDenied(roleClient, 'authenticated', `SELECT * FROM public.submit_intento_evaluacion($1, $2, '{}'::jsonb, 10)`, [intentoSubmit, ALUMNO_A], 'authenticated submit');
      await expectPermissionDenied(roleClient, 'service_role', `SELECT public.merge_respuestas_autosave($1, $2, '{}'::jsonb, NOW())`, [intentoAutosave, ALUMNO_A], 'service_role autosave');

      // 2. Pruebas de auth.uid() en runtime como authenticated (NULL, ajeno, propietario)
      await roleClient.query('BEGIN');
      await roleClient.query('SET LOCAL ROLE authenticated');
      await roleClient.query(`SELECT set_config('test.auth_uid', '', true)`);
      const nullUidRes = await roleClient.query(`SELECT public.merge_respuestas_autosave($1, $2, $3::jsonb, NOW()) AS ok`, [intentoAutosave, ALUMNO_A, JSON.stringify({ [Q1]: 'a' })]);
      if (nullUidRes.rows[0].ok !== false) throw new Error('auth.uid() NULL debe retornar false');

      await roleClient.query(`SELECT set_config('test.auth_uid', $1, true)`, [ALUMNO_B]);
      const otherUidRes = await roleClient.query(`SELECT public.merge_respuestas_autosave($1, $2, $3::jsonb, NOW()) AS ok`, [intentoAutosave, ALUMNO_A, JSON.stringify({ [Q1]: 'a' })]);
      if (otherUidRes.rows[0].ok !== false) throw new Error('auth.uid() ajeno debe retornar false');

      await roleClient.query(`SELECT set_config('test.auth_uid', $1, true)`, [ALUMNO_A]);
      const ownerUidRes = await roleClient.query(`SELECT public.merge_respuestas_autosave($1, $2, $3::jsonb, NOW()) AS ok`, [intentoAutosave, ALUMNO_A, JSON.stringify({ [Q1]: 'a' })]);
      if (ownerUidRes.rows[0].ok !== true) throw new Error('auth.uid() propietario debe retornar true');
      await roleClient.query('COMMIT');
    } finally {
      await roleClient.end();
    }

    // 3. Concurrencia real con observación de bloqueo en pg_stat_activity: autosave simultáneo (claves distintas)
    const a1 = new Client({ connectionString: pgUrl });
    const a2 = new Client({ connectionString: pgUrl });
    await Promise.all([a1.connect(), a2.connect()]);
    try {
      const a2Pid = (await a2.query('SELECT pg_backend_pid() AS pid')).rows[0].pid;
      await a1.query('BEGIN');
      await a1.query('SET LOCAL ROLE authenticated');
      await a1.query(`SELECT set_config('test.auth_uid', $1, true)`, [ALUMNO_A]);
      const ar1Res = await a1.query(`SELECT public.merge_respuestas_autosave($1, $2, $3::jsonb, NOW()) AS ok`, [intentoAutosave, ALUMNO_A, JSON.stringify({ [Q1]: 'a' })]);

      await a2.query('BEGIN');
      await a2.query('SET LOCAL ROLE authenticated');
      await a2.query(`SELECT set_config('test.auth_uid', $1, true)`, [ALUMNO_A]);
      const a2Promise = a2.query(`SELECT public.merge_respuestas_autosave($1, $2, $3::jsonb, NOW()) AS ok`, [intentoAutosave, ALUMNO_A, JSON.stringify({ [Q2]: 'b' })]);

      await waitForLockWait(admin, a2Pid, 5000);
      await a1.query('COMMIT');

      const ar2Res = await withTimeout(a2Promise, 5000, 'autosave a2 tras liberar a1');
      await a2.query('COMMIT');

      if (ar1Res.rows[0].ok !== true || ar2Res.rows[0].ok !== true) {
        throw new Error(`Concurrencia autosave fallida: ${JSON.stringify([ar1Res.rows[0].ok, ar2Res.rows[0].ok])}`);
      }
      const autoRow = await admin.query(`SELECT respuestas_json FROM public.intentos_evaluacion WHERE id = $1`, [intentoAutosave]);
      const merged = autoRow.rows[0].respuestas_json;
      if (merged[Q1] !== 'a' || merged[Q2] !== 'b') {
        throw new Error(`Autosave concurrente no preservó ambas claves: ${JSON.stringify(merged)}`);
      }
    } finally {
      await Promise.all([a1.end().catch(() => {}), a2.end().catch(() => {})]);
    }

    // 4. Concurrencia real con observación de bloqueo en pg_stat_activity: submit simultáneo bajo service_role
    const c1 = new Client({ connectionString: pgUrl });
    const c2 = new Client({ connectionString: pgUrl });
    await Promise.all([c1.connect(), c2.connect()]);
    try {
      const c2Pid = (await c2.query('SELECT pg_backend_pid() AS pid')).rows[0].pid;
      await c1.query('BEGIN');
      await c1.query('SET LOCAL ROLE service_role');
      const c1Respuestas = { [Q1]: 'a', [Q2]: 'b' };
      const c1Res = await c1.query(`SELECT * FROM public.submit_intento_evaluacion($1, $2, $3::jsonb, 10)`, [intentoSubmit, ALUMNO_A, JSON.stringify(c1Respuestas)]);

      await c2.query('BEGIN');
      await c2.query('SET LOCAL ROLE service_role');
      const c2Respuestas = { [Q1]: 'x', [Q2]: 'x' };
      const c2Promise = c2.query(`SELECT * FROM public.submit_intento_evaluacion($1, $2, $3::jsonb, 12)`, [intentoSubmit, ALUMNO_A, JSON.stringify(c2Respuestas)]);

      await waitForLockWait(admin, c2Pid, 5000);
      await c1.query('COMMIT');

      const c2Res = await withTimeout(c2Promise, 5000, 'submit c2 tras liberar c1');
      await c2.query('COMMIT');

      const r1 = { who: 'c1', row: c1Res.rows[0], tiempo: 10, respuestas: c1Respuestas };
      const r2 = { who: 'c2', row: c2Res.rows[0], tiempo: 12, respuestas: c2Respuestas };

      const statuses = [r1.row.status, r2.row.status].sort();
      if (statuses[0] !== 'NOT_IN_PROGRESS' || statuses[1] !== 'OK') {
        throw new Error(`Concurrencia submit fallida: ${JSON.stringify(statuses)}`);
      }

      const winner = r1.row.status === 'OK' ? r1 : r2;
      const finalRes = await admin.query(
        `SELECT estado, respuestas_json, puntuacion, puntos_obtenidos, puntos_totales, tiempo_empleado_seg
         FROM public.intentos_evaluacion WHERE id = $1`,
        [intentoSubmit]
      );
      const finalRow = finalRes.rows[0];
      if (
        finalRow.estado !== 'completado' ||
        JSON.stringify(finalRow.respuestas_json) !== JSON.stringify(winner.respuestas) ||
        Number(finalRow.puntuacion) !== Number(winner.row.puntuacion) ||
        finalRow.puntos_obtenidos !== winner.row.puntos_obtenidos ||
        finalRow.puntos_totales !== winner.row.puntos_totales ||
        finalRow.tiempo_empleado_seg !== winner.tiempo
      ) {
        throw new Error(`Estado final inconsistente con ganador (${winner.who}): ${JSON.stringify(finalRow)}`);
      }
    } finally {
      await Promise.all([c1.end().catch(() => {}), c2.end().catch(() => {})]);
    }

    console.log('G6/G8 PASS: Todas las aserciones SQL, roles, identidad y concurrencia pasaron.');
  } finally {
    await admin.query(`DELETE FROM public.intentos_evaluacion WHERE id IN ($1, $2)`, [intentoSubmit, intentoAutosave]).catch(() => {});
    await admin.query(`DELETE FROM public.preguntas WHERE id IN ($1, $2)`, [Q1, Q2]).catch(() => {});
    await admin.query(`DELETE FROM public.evaluaciones WHERE id = $1`, [EVAL_ID]).catch(() => {});
    await admin.query(`DELETE FROM public.profiles WHERE id IN ($1, $2)`, [ALUMNO_A, ALUMNO_B]).catch(() => {});
    await admin.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

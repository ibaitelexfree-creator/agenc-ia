import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockGetUser = vi.fn();
const mockRpc = vi.fn();
const mockAdminRpc = vi.fn();
const mockAdminFrom = vi.fn();
const mockUserFrom = vi.fn();

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(async () => ({
    auth: { getUser: mockGetUser },
    from: mockUserFrom,
    rpc: mockRpc,
  })),
}));

vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: vi.fn(() => ({
    from: mockAdminFrom,
    rpc: mockAdminRpc,
  })),
}));

vi.mock('@/lib/srs', () => ({
  calculateNextReview: vi.fn(() => ({ interval: 1, repetition: 1, easeFactor: 2.5, nextReview: new Date() })),
}));

vi.mock('@/lib/security/rate-limit', () => ({
  rateLimit: vi.fn(() => ({ success: true, reset: Date.now() + 60000 })),
}));

import { POST as submitPost } from './submit/route';
import { POST as startPost } from './start/route';
import { PATCH as autosavePatch } from './autosave/route';

describe('Evaluation Routes Security & Atomicity (Mocked Unit Tests)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('submit: rejects unauthenticated submit with 401', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null }, error: null });
    const req = new Request('http://localhost/api/evaluation/submit', {
      method: 'POST',
      body: JSON.stringify({ intento_id: 'int-1', respuestas: { q1: 'a' } }),
    });
    const res = await submitPost(req);
    expect(res.status).toBe(401);
  });

  it('submit: rejects invalid tiempo_empleado_seg (negative, float, string, >86400)', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });
    for (const badTiempo of [-1, 1.5, '10', 90000, null]) {
      const req = new Request('http://localhost/api/evaluation/submit', {
        method: 'POST',
        body: JSON.stringify({ intento_id: 'int-1', respuestas: { q1: 'a' }, tiempo_empleado_seg: badTiempo }),
      });
      const res = await submitPost(req);
      expect(res.status).toBe(400);
    }
  });

  it('submit: returns 404 for not found, 403 for forbidden, 400 for invalid respuestas', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });

    mockAdminRpc.mockResolvedValueOnce({ data: [{ status: 'NOT_FOUND' }], error: null });
    let res = await submitPost(new Request('http://localhost/api/evaluation/submit', {
      method: 'POST',
      body: JSON.stringify({ intento_id: 'int-x', respuestas: { q1: 'a' } }),
    }));
    expect(res.status).toBe(404);

    mockAdminRpc.mockResolvedValueOnce({ data: [{ status: 'FORBIDDEN' }], error: null });
    res = await submitPost(new Request('http://localhost/api/evaluation/submit', {
      method: 'POST',
      body: JSON.stringify({ intento_id: 'int-other', respuestas: { q1: 'a' } }),
    }));
    expect(res.status).toBe(403);

    mockAdminRpc.mockResolvedValueOnce({ data: [{ status: 'INVALID_RESPUESTAS' }], error: null });
    res = await submitPost(new Request('http://localhost/api/evaluation/submit', {
      method: 'POST',
      body: JSON.stringify({ intento_id: 'int-1', respuestas: { foreign_q: 'a' } }),
    }));
    expect(res.status).toBe(400);
  });

  it('submit: concurrent double-submit allows only one winner (200) and rejects loser (409)', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });

    let currentEstado = 'en_progreso';
    mockAdminRpc.mockImplementation(async (fnName: string) => {
      if (fnName === 'submit_intento_evaluacion') {
        if (currentEstado !== 'en_progreso') {
          return { data: [{ status: 'NOT_IN_PROGRESS' }], error: null };
        }
        currentEstado = 'completado';
        return {
          data: [{
            status: 'OK',
            puntos_obtenidos: 8,
            puntos_totales: 10,
            puntuacion: 80,
            aprobado: true,
            respuestas_finales: { q1: 'a' },
          }],
          error: null,
        };
      }
      return { data: null, error: null };
    });

    mockUserFrom.mockImplementation(() => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            single: async () => ({
              data: { preguntas_json: ['q1'], evaluacion: { entidad_id: 'u1', mostrar_respuestas: false, nota_aprobado: 70 } },
              error: null,
            }),
          }),
          gte: async () => ({ data: [], error: null }),
        }),
      }),
    }));

    mockRpc.mockResolvedValue({ data: null, error: null });

    const req1 = new Request('http://localhost/api/evaluation/submit', {
      method: 'POST',
      body: JSON.stringify({ intento_id: 'int-1', respuestas: { q1: 'a' }, tiempo_empleado_seg: 10 }),
    });
    const req2 = new Request('http://localhost/api/evaluation/submit', {
      method: 'POST',
      body: JSON.stringify({ intento_id: 'int-1', respuestas: { q1: 'b' }, tiempo_empleado_seg: 12 }),
    });

    const [res1, res2] = await Promise.all([submitPost(req1), submitPost(req2)]);
    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([200, 409]);
  });

  it('submit: secondary side-effect failure does not invalidate committed submit (returns 200)', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });
    mockAdminRpc.mockResolvedValue({
      data: [{
        status: 'OK',
        puntos_obtenidos: 10,
        puntos_totales: 10,
        puntuacion: 100,
        aprobado: true,
        respuestas_finales: { q1: 'a' },
      }],
      error: null,
    });
    mockUserFrom.mockImplementation(() => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            single: async () => ({
              data: { preguntas_json: ['q1'], evaluacion: { entidad_id: 'u1', mostrar_respuestas: false, nota_aprobado: 70 } },
              error: null,
            }),
          }),
          gte: async () => ({ data: [], error: null }),
        }),
      }),
    }));
    mockRpc.mockRejectedValue(new Error('RPC side-effect failure'));

    const res = await submitPost(new Request('http://localhost/api/evaluation/submit', {
      method: 'POST',
      body: JSON.stringify({ intento_id: 'int-1', respuestas: { q1: 'a' }, tiempo_empleado_seg: 5 }),
    }));
    expect(res.status).toBe(200);
  });

  it('start: returns 409 if resume ultima_actividad update affects 0 rows (attempt no longer en_progreso)', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });
    mockRpc.mockResolvedValue({ data: true, error: null });

    mockUserFrom.mockImplementation((table: string) => {
      if (table === 'evaluaciones') {
        return {
          select: () => ({
            eq: () => ({
              single: async () => ({
                data: { id: 'eval-1', tipo: 'examen_modulo', entidad_tipo: 'modulo', entidad_id: 'm1' },
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === 'intentos_evaluacion') {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                eq: () => ({
                  order: () => ({
                    limit: () => ({
                      maybeSingle: async () => ({
                        data: {
                          id: 'int-1',
                          alumno_id: 'user-1',
                          estado: 'en_progreso',
                          preguntas_json: ['q1'],
                          ultima_actividad: new Date().toISOString(),
                        },
                        error: null,
                      }),
                    }),
                  }),
                }),
              }),
            }),
          }),
          update: () => ({
            eq: () => ({
              eq: () => ({
                eq: () => ({
                  select: () => ({
                    maybeSingle: async () => ({ data: null, error: null }),
                  }),
                }),
              }),
            }),
          }),
        };
      }
      return {};
    });

    mockAdminFrom.mockImplementation(() => ({
      select: () => ({
        in: async () => ({ data: [{ id: 'q1' }], error: null }),
      }),
    }));

    const res = await startPost(new Request('http://localhost/api/evaluation/start', {
      method: 'POST',
      body: JSON.stringify({ evaluacion_id: 'eval-1' }),
    }));
    expect(res.status).toBe(409);
  });

  it('autosave: returns saved: false when attempt is already completado', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });
    mockUserFrom.mockImplementation(() => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            single: async () => ({ data: { id: 'int-1', estado: 'completado' }, error: null }),
          }),
        }),
      }),
    }));

    const req = new Request('http://localhost/api/evaluation/autosave', {
      method: 'PATCH',
      body: JSON.stringify({ intento_id: 'int-1', respuestas: { q1: 'b' } }),
    });
    const res = await autosavePatch(req);
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.saved).toBe(false);
    expect(json.reason).toBe('attempt_not_in_progress');
  });

  it('autosave: real RPC error returns 500 without insecure fallback', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });
    mockUserFrom.mockImplementation(() => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            single: async () => ({ data: { id: 'int-1', estado: 'en_progreso' }, error: null }),
          }),
        }),
      }),
    }));
    mockRpc.mockResolvedValue({ data: null, error: { code: 'XX000', message: 'internal db error' } });

    const req = new Request('http://localhost/api/evaluation/autosave', {
      method: 'PATCH',
      body: JSON.stringify({ intento_id: 'int-1', respuestas: { q1: 'b' } }),
    });
    const res = await autosavePatch(req);
    expect(res.status).toBe(500);
  });
});

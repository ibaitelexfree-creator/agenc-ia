# FINAL SECURITY REMEDIATION — FUNCTION REVIEW (SEC-04)

**Fecha:** 2026-12-24

---

## 1. Matriz de las 8 Funciones `SECURITY DEFINER`

| Función | Firma esperada | `search_path` | `PUBLIC` / `anon` | `authenticated` | `service_role` |
| :--- | :--- | :--- | :---: | :---: | :---: |
| `public.add_xp` | `(p_user_id uuid, p_amount integer)` | `pg_catalog, public` | Revoked | Granted (RPC) | Granted |
| `public.completar_desafio_diario` | Validada por firma exacta | `pg_catalog, public` | Revoked | Granted (RPC) | Granted |
| `public.es_staff` | Validada por firma exacta | `pg_catalog, public` | Revoked | Granted (RLS helper) | Granted |
| `public.evaluar_habilidades` | Validada por firma exacta | `pg_catalog, public` | Revoked | Granted (RPC) | Granted |
| `public.handle_new_user` | Trigger function | `pg_catalog, public` | Revoked | **Revoked** | Granted |
| `public.merge_respuestas_autosave` | Validada por firma exacta | `pg_catalog, public` | Revoked | Granted (RPC) | Granted |
| `public.registrar_actividad_alumno` | Validada por firma exacta | `pg_catalog, public` | Revoked | Granted (RPC) | Granted |
| `public.verificar_desbloqueos_dependencias` | Validada por firma exacta | `pg_catalog, public` | Revoked | Granted (RPC) | Granted |

- **9ª función `SECURITY DEFINER`:** Ya tenía `search_path` configurado en Production y **no** fue modificada.

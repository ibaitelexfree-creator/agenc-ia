# SECURITY AUTHENTICATION AND AUTHORIZATION

**Phase:** Phase 13  
**Head SHA:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac` (`develop`)

## Controls Verified
- `src/lib/auth-guard.ts` provides `checkAuth()`, `requireAdmin()`, and `requireInstructor()` with server-side Supabase `getUser()` verification.
- `src/lib/auth-guard.test.ts`: 10/10 tests passing.
- **Phase 13 Fix:** `src/app/api/student/micro-lecciones/route.ts` updated from `supabase.auth.getSession()` to `supabase.auth.getUser()` so session tokens are always validated against Supabase Auth server-side.

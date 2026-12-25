# PHASE 6 CLIENT BOUNDARY AUDIT
- **Server Component (`src/app/[locale]/academy/unit/[id]/page.tsx`):** Uses `requireAuth`, `verifyUnitAccess`, and `createClient` from `@/lib/supabase/server`. Remains a Server Component.
- **Client Component (`src/app/[locale]/academy/unit/[id]/UnitReaderMain.tsx`):** Uses `useEffect`, `useState`, `useRouter`, `useTranslations`, `useAcademyFeedback`, `useUnitProgress`, `useMissionStore`, and `dynamic(..., { ssr: false })`. Contains zero server-only imports. Adding `'use client';` at line 1 is the minimal, architecturally correct fix.

# 33M24_04_LEADERBOARD_PRIVACY_REMEDIATION

**Canonical Execution ID:** `33M-24`  
**Status:** IMPLEMENTED AND VERIFIED (Application API Layer)

## 1. Findings
1. `src/app/api/academy/leaderboard/route.ts`: When `p.leaderboard_visibility === 'anonymous'`, the route returned `id: p.id` (the real profile UUID) for other users, exposing their real UUIDs.
2. `src/app/api/student/leaderboard/route.ts`: When `!entry.public_profile && entry.id !== user.id`, the route spread `...entry` without masking `id`, exposing the real profile UUID of non-public/anonymous users.

## 2. Corrections Implemented
- `src/app/api/academy/leaderboard/route.ts`:
  - For `p.leaderboard_visibility === 'anonymous'`, `id` is now set to `isCurrentUser ? p.id : \`anonymous-${index + 1}\`` so other anonymous users' real UUIDs are never exposed.
- `src/app/api/student/leaderboard/route.ts`:
  - Explicitly checks `isPublic = entry.public_profile === true && entry.leaderboard_visibility !== 'anonymous' && entry.leaderboard_visibility !== 'private'`.
  - For non-public entries where `!isCurrentUser`, `id` is masked as `\`anonymous-${index + 1}\`` alongside `nombre: null`, `apellidos: null`, `avatar_url: null`.

## 3. Regression Tests Added
- `src/app/api/academy/leaderboard/route.test.ts` (unauthenticated 401, public user intact, anonymous other user UUID masked, current user preserved).
- `src/app/api/student/leaderboard/route.test.ts` (unauthenticated 401, public user intact, non-public other user UUID masked, current user preserved).

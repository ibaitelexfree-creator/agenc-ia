export const SHELL_NAMESPACES = [
  'nav',
  'footer',
  'common',
  'cookies',
  'cookies_banner',
  'auth',
  'search',
  'newsletter',
  'club_socias',
] as const;

export const HOME_NAMESPACES = [
  's1',
  's2_identity',
  's3',
  's3_adapts_new',
  's4',
  's5',
  'blog',
  'reviews',
  'home',
  'hero',
] as const;

export function pickMessages(
  messages: Record<string, unknown>,
  namespaces: readonly string[]
): Record<string, unknown> {
  const picked: Record<string, unknown> = {};
  for (const ns of namespaces) {
    if (ns in messages) {
      picked[ns] = messages[ns];
    }
  }
  return picked;
}

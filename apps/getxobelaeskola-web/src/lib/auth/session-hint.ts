export function hasSessionHint(): boolean {
  if (typeof document === 'undefined') return false;
  const cookie = document.cookie || '';
  return (
    /(?:^|;\s*)gbe_has_session=1(?:;|$)/.test(cookie) ||
    /sb-[^-]+-auth-token/.test(cookie)
  );
}

export function setSessionHintCookie(): void {
  if (typeof document === 'undefined') return;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `gbe_has_session=1; path=/; max-age=2592000; SameSite=Lax${secure}`;
}

export function clearSessionHintCookie(): void {
  if (typeof document === 'undefined') return;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `gbe_has_session=; path=/; max-age=0; SameSite=Lax${secure}`;
}

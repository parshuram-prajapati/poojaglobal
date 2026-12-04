export const CANONICAL_ORIGIN = 'https://poojaglobal.in';

export function buildCanonicalUrl(pathname: string): string {
  const cleanPath = (pathname || '/').split('?')[0].split('#')[0].trim();
  if (!cleanPath || cleanPath === '/') {
    return `${CANONICAL_ORIGIN}/`;
  }
  const normalized = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  const withoutTrailing = normalized.replace(/\/+$/, '');
  return `${CANONICAL_ORIGIN}${withoutTrailing || '/'}`;
}

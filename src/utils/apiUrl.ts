const rawApiBase = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

/**
 * Resolves a backend API or media path against VITE_API_URL when frontend and backend are hosted separately.
 * Absolute URLs (http/https/data/blob) are returned unchanged; local dev without VITE_API_URL uses relative paths.
 */
export function apiUrl(path: string): string {
  if (!path) return path;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  if (!rawApiBase) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${rawApiBase}${normalized}`;
}

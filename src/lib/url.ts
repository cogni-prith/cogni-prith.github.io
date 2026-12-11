/** Prefix an internal path with the configured base, so links work on a project site too. */
export function href(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  if (/^(https?:|mailto:|#)/.test(path)) return path;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

/** True when `current` is `target` or a page below it. */
export function isActive(current: string, target: string): boolean {
  const strip = (p: string) => p.replace(import.meta.env.BASE_URL.replace(/\/$/, ''), '') || '/';
  const c = strip(current);
  return target === '/' ? c === '/' : c.startsWith(target);
}

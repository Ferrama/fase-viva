export function siteOrigin() {
  const configured = import.meta.env.SITE as string | undefined;
  return (configured || 'https://faseviva.com').replace(/\/$/, '');
}

export function absoluteUrl(path: string) {
  const origin = siteOrigin();
  if (!path || path === '/') return `${origin}/`;
  const clean = path.startsWith('/') ? path : `/${path}`;
  const isFile = /\.[a-z0-9]+$/i.test(clean);
  if (isFile) return `${origin}${clean}`;
  return `${origin}${clean.endsWith('/') ? clean : `${clean}/`}`;
}

export function normalizePath(pathname: string) {
  if (!pathname || pathname === '/') return '/';
  const withSlash = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return withSlash.replace(/\/{2,}/g, '/');
}

export function isCurrent(href: string, pathname: string) {
  const current = normalizePath(pathname);
  const target = normalizePath(href);
  if (target === '/') return current === '/';
  if (target === '/blog/') return current.startsWith('/blog/');
  return current === target;
}

export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

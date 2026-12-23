export const BASE_PATH = "/bestdeals";
export const DEFAULT_SITE_URL = "https://mjworkspace.com/bestdeals";

export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL;
  return raw.replace(/\/$/, "");
}

export function withTrailingSlash(path = "/"): string {
  if (!path || path === "/") return "/";
  const [pathname, query] = path.split("?");
  const trimmed = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return query ? `${trimmed}?${query}` : trimmed;
}

export function absUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === "/") return `${siteUrl()}/`;
  return `${siteUrl()}${normalized}`;
}

/** Prefix public files such as deal illustrations. next/link already applies basePath. */
export function assetUrl(path: string): string {
  if (!path) return path;
  if (/^https?:\/\//i.test(path) || path.startsWith("data:")) return path;
  if (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`)) return path;
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Public URL prefix for this GitHub Pages slot. */
export const BASE_PATH = "/subscriptionhiketracker";
export const SITE_URL = "https://mjworkspace.com/subscriptionhiketracker";

/** Prefix a root-relative path for raw anchors, images, forms and feeds.
 *  next/link already applies Next's basePath, so do not use this with Link. */
export function withBase(href: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  if (href === BASE_PATH || href.startsWith(`${BASE_PATH}/`)) return href;
  return `${BASE_PATH}${href}`;
}

import { SITE_URL } from "@/lib/constants";

/** Apex site origin used in canonicals + redirects (never www). */
export const CANONICAL_ORIGIN = SITE_URL.replace(/\/$/, "");

/** Public SEO endpoints crawlers should discover. */
export const SEO_PATHS = {
  sitemap: "/sitemap.xml",
  robots: "/robots.txt",
  llms: "/llms.txt",
} as const;

export function canonicalPath(pathname: string) {
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1) || "/";
  return path || "/";
}

export function canonicalUrl(pathname: string) {
  const path = canonicalPath(pathname);
  return path === "/" ? `${CANONICAL_ORIGIN}/` : `${CANONICAL_ORIGIN}${path}`;
}

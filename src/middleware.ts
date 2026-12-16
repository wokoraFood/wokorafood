import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { withSecurityHeaders } from "@/lib/security";
import { CANONICAL_ORIGIN, canonicalPath, canonicalUrl } from "@/lib/seo";

function isLocalHost(host: string) {
  return (
    host.startsWith("localhost") ||
    host.startsWith("127.0.0.1") ||
    host.endsWith(".local")
  );
}

function stripDefaultDietParams(req: NextRequest) {
  const url = req.nextUrl.clone();
  let changed = false;

  // ?diet=all is the default view — same page as the clean URL (GSC duplicates).
  if (url.searchParams.get("diet") === "all") {
    url.searchParams.delete("diet");
    changed = true;
  }

  // mark only applies to Combo / Special plates.
  const mark = url.searchParams.get("mark");
  if (mark) {
    const plate = url.pathname === "/menu/combo" || url.pathname === "/menu/special";
    const diet = url.searchParams.get("diet");
    if (!plate && diet !== "combo" && diet !== "special") {
      url.searchParams.delete("mark");
      changed = true;
    }
  }

  if (!changed) return null;
  url.search = url.searchParams.toString() ? `?${url.searchParams.toString()}` : "";
  return url;
}

export async function middleware(req: NextRequest) {
  const host = (req.headers.get("host") || "").split(":")[0].toLowerCase();
  const proto = (req.headers.get("x-forwarded-proto") || req.nextUrl.protocol.replace(":", "")).toLowerCase();

  // Force https + apex host (fixes www / http duplicates in GSC).
  if (host && !isLocalHost(host)) {
    const needsHttps = proto === "http";
    const needsApex = host.startsWith("www.");
    if (needsHttps || needsApex) {
      const apexHost = host.replace(/^www\./, "");
      const target = new URL(req.nextUrl.pathname + req.nextUrl.search, `https://${apexHost}`);
      return withSecurityHeaders(NextResponse.redirect(target, 301));
    }
  }

  const cleaned = stripDefaultDietParams(req);
  if (cleaned && cleaned.href !== req.nextUrl.href) {
    return withSecurityHeaders(NextResponse.redirect(cleaned, 301));
  }

  const path = req.nextUrl.pathname;
  const origin = isLocalHost(host) ? req.nextUrl.origin : CANONICAL_ORIGIN;
  const isKitchen = path === "/admin" || path.startsWith("/admin/");
  const isAccount = path === "/account" || path.startsWith("/account/");

  if (isKitchen) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token?.id) {
      const login = new URL("/login", origin);
      login.searchParams.set("callbackUrl", "/admin");
      return withSecurityHeaders(NextResponse.redirect(login));
    }
    if (token.role !== "admin") {
      return withSecurityHeaders(NextResponse.redirect(new URL("/", origin)));
    }
    const res = withSecurityHeaders(NextResponse.next());
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  if (isAccount) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token?.id) {
      const login = new URL("/login", origin);
      login.searchParams.set("callbackUrl", path);
      return withSecurityHeaders(NextResponse.redirect(login));
    }
    if (token.role === "admin") {
      return withSecurityHeaders(NextResponse.redirect(new URL("/admin", origin)));
    }
    const res = withSecurityHeaders(NextResponse.next());
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  const res = withSecurityHeaders(NextResponse.next());

  // Private / utility routes — tell Google not to index even if linked.
  if (
    path === "/cart" ||
    path === "/login" ||
    path === "/signup" ||
    path === "/forgot-password" ||
    path === "/reset-password" ||
    path.startsWith("/order/") ||
    path.startsWith("/table/")
  ) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  // Explicit canonical for public HTML pages (helps diet/?callbackUrl duplicates).
  if (
    !path.startsWith("/api/") &&
    !path.startsWith("/_next/") &&
    !path.includes(".")
  ) {
    const canon = canonicalUrl(canonicalPath(path));
    res.headers.set("Link", `<${canon}>; rel="canonical"`);
  }

  return res;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};

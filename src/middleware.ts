import { NextRequest, NextResponse } from "next/server";

const LOCALES = ["en", "es", "pt"];
const DEFAULT = "en";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Skip API routes and static assets
  if (pathname.startsWith("/api/") || pathname.startsWith("/_next/") || pathname === "/favicon.ico" || pathname === "/sitemap.xml" || pathname.startsWith("/locales/")) {
    return NextResponse.next();
  }

  // Check if path already has a locale prefix
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length > 0 && LOCALES.includes(segments[0])) {
    // Already locale-prefixed - pass through
    const res = NextResponse.next();
    res.headers.set("Content-Language", segments[0]);
    return res;
  }

  // Redirect root to /en
  const locale = DEFAULT;
  const newUrl = new URL(`/${locale}${pathname}`, req.url);
  return NextResponse.redirect(newUrl);
}

export const config = {
  matcher: ["/((?!_next|api|locales|favicon.ico|sitemap.xml).*)"],
};

import { NextResponse, type NextRequest } from "next/server";

// Cheap first gate: no auth cookie -> login. Real role enforcement happens server-side in the API (401/403)
// and again in each dashboard layout after /auth/me resolves.
export function middleware(req: NextRequest) {
  if (!req.cookies.get("cs_token")) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(req.nextUrl.pathname + req.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/profile", "/saved"] };

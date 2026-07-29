import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Everything except the client portal, login page, and static assets is
// internal-only: Ryan and Josh log in with the admin password.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublic =
    pathname.startsWith("/portal") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/uploads") ||
    pathname === "/logo-mark.png" ||
    pathname === "/logo-full.png";

  if (isPublic) return NextResponse.next();

  const authed = request.cookies.get("ff_admin")?.value === "1";
  if (!authed) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

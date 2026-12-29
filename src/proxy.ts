import { NextResponse, type NextRequest } from "next/server";

// A fast redirect for visitors with no session cookie. It is not the security boundary:
// every page and API route verifies the session against the database itself.
export function proxy(req: NextRequest) {
  if (req.cookies.has("mg_session")) return NextResponse.next();
  const url = new URL("/login", req.url);
  url.searchParams.set("next", req.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/home", "/create-wish", "/following", "/profile", "/profile/edit", "/wishes/:id/edit", "/notifications", "/settings", "/settings/:path*"],
};

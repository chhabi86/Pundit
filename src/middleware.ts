import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isLang, LANG_COOKIE } from "@/lib/site";

export function middleware(request: NextRequest) {
  const requested = request.nextUrl.searchParams.get("lang");
  const headers = new Headers(request.headers);
  if (isLang(requested)) headers.set("x-mandav-lang", requested);
  headers.set("x-mandav-path", request.nextUrl.pathname);
  const response = NextResponse.next({ request: { headers } });
  const host = request.headers.get("host") ?? "";
  if (host.split(":")[0]?.toLowerCase() === "bajgain-jotish-dev.apps.grok.bot") {
    response.headers.set("x-robots-tag", "noindex, nofollow");
  }
  if (isLang(requested)) {
    response.cookies.set(LANG_COOKIE, requested, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|webp|svg|ico)$).*)"],
};

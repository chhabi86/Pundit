import { NextResponse } from "next/server";
import { adminKeyMatches, configuredAdminKey, issueAdminCookie, rememberOwnerFromAdminKey, requestIsSameOrigin } from "@/lib/admin-auth";
import { clientIp, hashIp, rateLimited, recordSubmission } from "@/lib/spam";
import { ADMIN_COOKIE } from "@/lib/site";

export async function POST(request: Request) {
  if (!requestIsSameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!(await configuredAdminKey())) {
    return NextResponse.json({ error: "Admin key is not configured" }, { status: 503 });
  }
  const ipHash = hashIp(clientIp(request));
  if (await rateLimited(ipHash, "admin-login")) {
    return NextResponse.json({ error: "Too many admin key attempts" }, { status: 429 });
  }
  const body = (await request.json().catch(() => ({}))) as { key?: string };
  if (!(await adminKeyMatches(typeof body.key === "string" ? body.key : ""))) {
    await recordSubmission(ipHash, "admin-login");
    return NextResponse.json({ error: "The admin key was not accepted" }, { status: 401 });
  }
  await rememberOwnerFromAdminKey(request.headers);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, await issueAdminCookie(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return response;
}

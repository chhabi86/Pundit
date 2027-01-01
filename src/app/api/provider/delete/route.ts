import { NextResponse } from "next/server";
import { clearCookie, deleteProviderAccount, PREMIUM_COOKIE, PROVIDER_COOKIE } from "@/lib/account-delete";

export async function POST(request: Request) {
  const session = await deleteProviderAccount(request);
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(PROVIDER_COOKIE, "", clearCookie());
  response.cookies.set(PREMIUM_COOKIE, "", clearCookie());
  return response;
}

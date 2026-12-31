import { NextResponse } from "next/server";
import { CHAT_COOKIE } from "@/lib/chat-auth";
import { sql } from "@/lib/db";
import { hashToken } from "@/lib/premium";

export async function POST(request: Request) {
  const cookie = (request.headers.get("cookie") ?? "").split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${CHAT_COOKIE}=`));
  const token = cookie?.slice(CHAT_COOKIE.length + 1);
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    await sql("delete from chat_sessions where token_hash = $1", [hashToken(token)]);
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(CHAT_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
  return response;
}

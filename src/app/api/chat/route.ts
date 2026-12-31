import { NextResponse } from "next/server";
import { CHAT_COOKIE, openChatCustomer } from "@/lib/chat-auth";
import { chatChart } from "@/lib/chat-chart";
import { sql } from "@/lib/db";
import { chatError, chatRequestLang, localizeChartError } from "@/lib/chat-errors";
import { viewerHasFeature } from "@/lib/premium";
import { clientIp, hashIp, rateLimited, recordSubmission } from "@/lib/spam";
import { clean } from "@/lib/validate";

export async function GET(request: Request) {
  const opened = await openChatCustomer(request);
  const customer = opened.customer;
  const lang = chatRequestLang(request);
  if (!customer) return NextResponse.json({ error: chatError(lang, "signIn") }, { status: 401 });
  if (!(await viewerHasFeature(request, "kundli_detail"))) {
    return NextResponse.json({ error: chatError(lang, "premium") }, { status: 403 });
  }
  const messages = await sql<{ role: string; content: string; sources: string }>(
    `select role, content, sources from chat_messages where customer_id = $1 order by created_at, sequence_number`,
    [customer.id],
  );
  const chart = customer.birth_date && customer.birth_time && customer.place_id
    ? chatChart(customer.birth_date, customer.birth_time, customer.place_id) : null;
  const response = NextResponse.json({
    email: customer.email,
    birth: chart ? { date: customer.birth_date, time: customer.birth_time, placeId: customer.place_id } : null,
    chart: chart ? { calculatedFor: chart.calculatedFor, lagna: chart.lagna, moonNakshatra: chart.moonNakshatra, moonPada: chart.moonPada } : null,
    messages: messages.map((message) => ({ ...message, sources: JSON.parse(message.sources) })),
  }, { headers: { "Cache-Control": "no-store" } });
  if (opened.setCookie) response.cookies.set(CHAT_COOKIE, opened.setCookie.token, opened.setCookie.options);
  return response;
}

export async function POST(request: Request) {
  const opened = await openChatCustomer(request);
  const customer = opened.customer;
  const body: unknown = await request.json().catch(() => null);
  const input = body as { date?: unknown; time?: unknown; placeId?: unknown; consent?: unknown; lang?: unknown } | null;
  const lang = chatRequestLang(request, input?.lang);
  if (!customer) return NextResponse.json({ error: chatError(lang, "signIn") }, { status: 401 });
  if (!(await viewerHasFeature(request, "kundli_detail"))) {
    return NextResponse.json({ error: chatError(lang, "premium") }, { status: 403 });
  }
  const ip = hashIp(clientIp(request));
  if (await rateLimited(ip, "chat-birth", 10)) {
    return NextResponse.json({ error: chatError(lang, "tooManyRequests") }, { status: 429 });
  }
  await recordSubmission(ip, "chat-birth");
  const date = clean(input?.date, 10);
  const time = clean(input?.time, 5);
  const placeId = clean(input?.placeId, 80);
  if (input?.consent !== true) return NextResponse.json({ error: chatError(lang, "consent") }, { status: 400 });
  let chart: ReturnType<typeof chatChart>;
  try {
    chart = chatChart(date, time, placeId);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    return NextResponse.json({ error: localizeChartError(lang, message) }, { status: 400 });
  }
  if (customer.birth_date !== date || customer.birth_time !== time || customer.place_id !== placeId) {
    await sql(
      `with updated as (
        update chat_customers set birth_date = $1, birth_time = $2, place_id = $3 where id = $4 returning id
      ) delete from chat_messages where customer_id in (select id from updated)`,
      [date, time, placeId, customer.id],
    );
  } else {
    await sql("update chat_customers set birth_date = $1, birth_time = $2, place_id = $3 where id = $4", [date, time, placeId, customer.id]);
  }
  const response = NextResponse.json({
    chart: { calculatedFor: chart.calculatedFor, lagna: chart.lagna, moonNakshatra: chart.moonNakshatra, moonPada: chart.moonPada },
  });
  if (opened.setCookie) response.cookies.set(CHAT_COOKIE, opened.setCookie.token, opened.setCookie.options);
  return response;
}

export async function DELETE(request: Request) {
  const opened = await openChatCustomer(request);
  const customer = opened.customer;
  if (!customer) return NextResponse.json({ error: chatError(chatRequestLang(request), "signIn") }, { status: 401 });
  await sql("delete from chat_codes where email = $1", [customer.email]);
  await sql("delete from chat_customers where id = $1", [customer.id]);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(CHAT_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
  return response;
}

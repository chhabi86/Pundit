import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { answerChat, chatModelReady, GrokRequestError, grokModel } from "@/lib/chat-ai";
import { chatProvider, openaiModel } from "@/lib/chat-provider";
import { CHAT_COOKIE, openChatCustomer } from "@/lib/chat-auth";
import { chatChart } from "@/lib/chat-chart";
import { sql } from "@/lib/db";
import { devChatCodeRevealEnabled, requestHostNames } from "@/lib/deployment";
import { viewerHasFeature } from "@/lib/premium";
import { isLang, LANG_COOKIE } from "@/lib/site";
import { clientIp, hashIp, rateLimited, recordSubmission } from "@/lib/spam";

const MAX_QUESTION = 1000;
export const maxDuration = 60;

function failureReason(error: unknown) {
  if (error instanceof GrokRequestError) return error.message;
  if (error instanceof Error) return error.message.replace(/Bearer\s+\S+/gi, "Bearer [redacted]").slice(0, 180);
  return "unknown error";
}

export async function POST(request: Request) {
  try {
    return await handleChatMessage(request);
  } catch (error) {
    console.error("chat_answer_failed", {
      reason: failureReason(error),
      name: error instanceof Error ? error.name : "unknown",
      provider: chatProvider(requestHostNames(request)),
      model: chatProvider(requestHostNames(request)) === "openai" ? openaiModel() : grokModel(),
    });
    return NextResponse.json({ error: "The answer could not be generated. Please try again." }, { status: 502 });
  }
}

async function handleChatMessage(request: Request) {
  const opened = await openChatCustomer(request);
  const customer = opened.customer;
  if (!customer) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  if (!(await viewerHasFeature(request, "kundli_detail"))) {
    return NextResponse.json({ error: "Detailed kundli access is required for chat." }, { status: 403 });
  }
  if (!customer.birth_date || !customer.birth_time || !customer.place_id) {
    return NextResponse.json({ error: "Enter your birth details first." }, { status: 400 });
  }
  const body: unknown = await request.json().catch(() => null);
  const input = body as { question?: unknown; lang?: unknown } | null;
  const question = typeof input?.question === "string" ? input.question.trim() : "";
  if (!question || question.length > MAX_QUESTION) {
    return NextResponse.json({ error: "Enter a question of at most 1,000 characters." }, { status: 400 });
  }
  if (!chatModelReady(requestHostNames(request))) return NextResponse.json({ error: "Chat is not configured yet." }, { status: 503 });
  const ip = hashIp(clientIp(request));
  const user = hashIp(customer.id);
  if (await rateLimited(ip, "chat-message-ip", 20) || await rateLimited(user, "chat-message-user", 12)) {
    return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  }
  await recordSubmission(ip, "chat-message-ip");
  await recordSubmission(user, "chat-message-user");
  try {
    const history = await sql<{ role: "user" | "assistant"; content: string }>(
      `select role, content from
        (select role, content, created_at, sequence_number from chat_messages where customer_id = $1 order by created_at desc, sequence_number desc limit 10) recent
       order by created_at, sequence_number`,
      [customer.id],
    );
    const chart = chatChart(customer.birth_date, customer.birth_time, customer.place_id);
    const posted = typeof input?.lang === "string" ? input.lang : "";
    const cookieLang = (request.headers.get("cookie") ?? "").split(";").map((part) => part.trim()).find((part) => part.startsWith(`${LANG_COOKIE}=`))?.slice(LANG_COOKIE.length + 1) ?? "";
    const language = isLang(posted) ? posted : isLang(cookieLang) ? cookieLang : "en";
    const started = Date.now();
    const answer = await answerChat({ question, history, chart, lang: language, hosts: requestHostNames(request) });
    console.info("chat_answer_ok", {
      provider: answer.provider,
      model: answer.model,
      ms: Date.now() - started,
    });
    const inserted = await sql<{ id: string }>(
      `insert into chat_messages (id, customer_id, role, content, sources, created_at)
       select entries.id, c.id, entries.role, entries.content, entries.sources, clock_timestamp()
       from chat_customers c cross join
         (values ($1::text, 'user', $3::text, '[]', 0), ($4::text, 'assistant', $5::text, $6::text, 1))
         as entries(id, role, content, sources, position)
       where c.id = $2 and c.birth_date = $7 and c.birth_time = $8 and c.place_id = $9
       order by entries.position
       returning id`,
      [randomUUID(), customer.id, question, randomUUID(), answer.text, JSON.stringify(answer.sources),
        customer.birth_date, customer.birth_time, customer.place_id],
    );
    if (inserted.length !== 2) throw new Error("Chat details changed before the answer was saved");
    const devDetail = devChatCodeRevealEnabled(requestHostNames(request));
    const response = NextResponse.json(devDetail
      ? { answer: answer.text, sources: answer.sources, provider: answer.provider, model: answer.model }
      : { answer: answer.text, sources: answer.sources });
    if (opened.setCookie) response.cookies.set(CHAT_COOKIE, opened.setCookie.token, opened.setCookie.options);
    return response;
  } catch (error) {
    const reason = failureReason(error);
    console.error("chat_answer_failed", {
      reason,
      name: error instanceof Error ? error.name : "unknown",
      status: error instanceof GrokRequestError ? error.status : undefined,
      provider: chatProvider(requestHostNames(request)),
      model: chatProvider(requestHostNames(request)) === "openai" ? openaiModel() : grokModel(),
    });
    const devDetail = devChatCodeRevealEnabled(requestHostNames(request)) ? reason : "";
    const withDetail = (message: string) => devDetail ? `${message} (${devDetail})` : message;
    if (error instanceof GrokRequestError) {
      const creditFailure = error.status === 402 || /insufficient_quota|credit|billing|spending limit/i.test(error.detail);
      if (creditFailure) {
        return NextResponse.json({ error: withDetail("AI credits are unavailable. Check billing for the configured chat provider.") }, { status: 502 });
      }
      if (error.status === 401) {
        return NextResponse.json({ error: withDetail("AI authentication failed. Check the configured chat API key.") }, { status: 502 });
      }
      if (error.status === 403 || error.status === 404) {
        return NextResponse.json({ error: withDetail("The configured AI model is unavailable. Check the model setting.") }, { status: 502 });
      }
      if (error.status === 400) {
        return NextResponse.json({ error: withDetail("The AI service rejected the chat request. Check the model name and request settings.") }, { status: 502 });
      }
      if (error.status === 429) {
        return NextResponse.json({ error: withDetail("The AI service rate limit was reached. Please try again later.") }, { status: 502 });
      }
    }
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      return NextResponse.json({ error: withDetail("The AI service timed out. Please try again.") }, { status: 504 });
    }
    return NextResponse.json({ error: withDetail("The answer could not be generated. Please try again.") }, { status: 502 });
  }
}

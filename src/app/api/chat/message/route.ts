import { after, NextResponse } from "next/server";
import { chatModelReady, grokModel } from "@/lib/chat-ai";
import { chatProvider, openaiModel } from "@/lib/chat-provider";
import { CHAT_COOKIE, openChatCustomer } from "@/lib/chat-auth";
import { createChatJob, runChatJob } from "@/lib/chat-job";
import { devChatCodeRevealEnabled, requestHostNames } from "@/lib/deployment";
import { viewerHasFeature } from "@/lib/premium";
import { chatError, chatRequestLang } from "@/lib/chat-errors";
import { clientIp, hashIp, rateLimited, recordSubmission } from "@/lib/spam";

const MAX_QUESTION = 1000;
export const maxDuration = 90;

function scheduleChatJob(jobId: string) {
  try {
    after(() => runChatJob(jobId));
  } catch {
    void runChatJob(jobId);
  }
}

export async function POST(request: Request) {
  try {
    return await handleChatMessage(request);
  } catch (error) {
    console.error("chat_answer_failed", {
      errorType: error instanceof Error ? error.name : "unknown",
      provider: chatProvider(requestHostNames(request)),
      model: chatProvider(requestHostNames(request)) === "openai" ? openaiModel() : grokModel(),
    });
    return NextResponse.json({ error: chatError(chatRequestLang(request), "failed") }, { status: 502 });
  }
}

async function handleChatMessage(request: Request) {
  const opened = await openChatCustomer(request);
  const customer = opened.customer;
  const earlyLang = chatRequestLang(request);
  if (!customer) return NextResponse.json({ error: chatError(earlyLang, "signIn") }, { status: 401 });
  if (!(await viewerHasFeature(request, "kundli_detail"))) {
    return NextResponse.json({ error: chatError(earlyLang, "premium") }, { status: 403 });
  }
  if (!customer.birth_date || !customer.birth_time || !customer.place_id) {
    return NextResponse.json({ error: chatError(earlyLang, "birthFirst") }, { status: 400 });
  }
  const body: unknown = await request.json().catch(() => null);
  const input = body as { question?: unknown; lang?: unknown } | null;
  const language = chatRequestLang(request, input?.lang);
  const question = typeof input?.question === "string" ? input.question.trim() : "";
  if (!question || question.length > MAX_QUESTION) {
    return NextResponse.json({ error: chatError(language, "question") }, { status: 400 });
  }
  if (!chatModelReady(requestHostNames(request))) return NextResponse.json({ error: chatError(language, "notConfigured") }, { status: 503 });
  const ip = hashIp(clientIp(request));
  const user = hashIp(customer.id);
  if (await rateLimited(ip, "chat-message-ip", 20) || await rateLimited(user, "chat-message-user", 12)) {
    return NextResponse.json({ error: chatError(language, "tooManyMessages") }, { status: 429 });
  }
  await recordSubmission(ip, "chat-message-ip");
  await recordSubmission(user, "chat-message-user");
  const host = requestHostNames(request).find((name) => Boolean(name)) ?? "";
  const jobId = await createChatJob({
    customerId: customer.id,
    question,
    lang: language,
    host,
    birthDate: customer.birth_date,
    birthTime: customer.birth_time,
    placeId: customer.place_id,
  });
  scheduleChatJob(jobId);
  const devDetail = devChatCodeRevealEnabled(requestHostNames(request));
  const response = NextResponse.json(devDetail ? { jobId, status: "pending", debug: { errorType: null } } : { jobId, status: "pending" });
  if (opened.setCookie) response.cookies.set(CHAT_COOKIE, opened.setCookie.token, opened.setCookie.options);
  return response;
}

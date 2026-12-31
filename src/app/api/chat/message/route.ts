import { after, NextResponse } from "next/server";
import { chatModelReady, grokModel } from "@/lib/chat-ai";
import { chatProvider, openaiModel } from "@/lib/chat-provider";
import { CHAT_COOKIE, openChatCustomer } from "@/lib/chat-auth";
import { createChatJob, runChatJob } from "@/lib/chat-job";
import { devChatCodeRevealEnabled, requestHostNames } from "@/lib/deployment";
import { viewerHasFeature } from "@/lib/premium";
import { isLang, LANG_COOKIE } from "@/lib/site";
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
  const posted = typeof input?.lang === "string" ? input.lang : "";
  const cookieLang = (request.headers.get("cookie") ?? "").split(";").map((part) => part.trim()).find((part) => part.startsWith(`${LANG_COOKIE}=`))?.slice(LANG_COOKIE.length + 1) ?? "";
  const language = isLang(posted) ? posted : isLang(cookieLang) ? cookieLang : "en";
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

import { after, NextResponse } from "next/server";
import { chatCustomer } from "@/lib/chat-auth";
import { readChatJob, runChatJob } from "@/lib/chat-job";
import { chatError, chatRequestLang } from "@/lib/chat-errors";
import { isLang } from "@/lib/site";

export const maxDuration = 90;

function scheduleChatJob(jobId: string) {
  try {
    after(() => runChatJob(jobId));
  } catch {
    void runChatJob(jobId);
  }
}

export async function GET(request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  try {
    const customer = await chatCustomer(request);
    const requestLang = chatRequestLang(request);
    if (!customer) return NextResponse.json({ error: chatError(requestLang, "signIn") }, { status: 401 });
    const { jobId } = await params;
    if (!/^[0-9a-f-]{36}$/i.test(jobId)) return NextResponse.json({ error: chatError(requestLang, "jobMissing") }, { status: 404 });
    const job = await readChatJob(jobId, customer.id);
    if (!job) return NextResponse.json({ error: chatError(requestLang, "jobMissing") }, { status: 404 });
    if (job.status === "pending") scheduleChatJob(job.id);
    if (job.status === "done") {
      let sources: number[] = [];
      try {
        const parsed = JSON.parse(job.sources) as unknown;
        if (Array.isArray(parsed)) sources = parsed.filter((page) => typeof page === "number");
      } catch {
        sources = [];
      }
      return NextResponse.json({
        jobId: job.id,
        status: "done",
        answer: job.answer ?? "",
        sources,
      });
    }
    if (job.status === "failed") {
      const lang = isLang(job.lang) ? job.lang : requestLang;
      const error = job.error_message || chatError(lang, "failed");
      return NextResponse.json({
        jobId: job.id,
        status: "failed",
        error,
      });
    }
    return NextResponse.json({ jobId: job.id, status: job.status });
  } catch (error) {
    console.error("chat_job_poll_failed", { errorType: error instanceof Error ? error.name : "unknown" });
    return NextResponse.json({ error: chatError(chatRequestLang(request), "failed") }, { status: 502 });
  }
}

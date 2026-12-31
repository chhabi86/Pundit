import { after, NextResponse } from "next/server";
import { openChatCustomer } from "@/lib/chat-auth";
import { readChatJob, runChatJob } from "@/lib/chat-job";
import { devChatCodeRevealEnabled, requestHostNames } from "@/lib/deployment";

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
    const opened = await openChatCustomer(request);
    const customer = opened.customer;
    if (!customer) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    const { jobId } = await params;
    if (!/^[0-9a-f-]{36}$/i.test(jobId)) return NextResponse.json({ error: "Chat job not found." }, { status: 404 });
    const job = await readChatJob(jobId, customer.id);
    if (!job) return NextResponse.json({ error: "Chat job not found." }, { status: 404 });
    if (job.status === "pending") scheduleChatJob(job.id);
    const devDetail = devChatCodeRevealEnabled(requestHostNames(request));
    const debug = devDetail
      ? { errorType: job.error_type, provider: job.provider, model: job.model }
      : undefined;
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
        ...(debug ? { debug, provider: job.provider, model: job.model } : {}),
      });
    }
    if (job.status === "failed") {
      const error = job.error_message || "The answer could not be generated. Please try again.";
      return NextResponse.json({
        jobId: job.id,
        status: "failed",
        error: devDetail && job.error_type ? `${error} (${job.error_type})` : error,
        ...(debug ? { debug } : {}),
      });
    }
    return NextResponse.json({ jobId: job.id, status: job.status, ...(debug ? { debug } : {}) });
  } catch (error) {
    console.error("chat_job_poll_failed", { errorType: error instanceof Error ? error.name : "unknown" });
    return NextResponse.json({ error: "The answer could not be generated. Please try again." }, { status: 502 });
  }
}

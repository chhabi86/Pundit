import { randomUUID } from "node:crypto";
import { answerChat, chatErrorType, GrokRequestError } from "./chat-ai";
import { chatChart } from "./chat-chart";
import { sql } from "./db";
import { isLang, type Lang } from "./site";

export type ChatJobRow = {
  id: string;
  customer_id: string;
  question: string;
  lang: string;
  host: string;
  birth_date: string;
  birth_time: string;
  place_id: string;
  status: "pending" | "running" | "done" | "failed";
  answer: string | null;
  sources: string;
  provider: string | null;
  model: string | null;
  error_type: string | null;
  error_message: string | null;
};

function failureMessage(error: unknown) {
  if (error instanceof GrokRequestError) {
    const creditFailure = error.status === 402 || /insufficient_quota|credit|billing|spending limit/i.test(error.detail);
    if (creditFailure) return "AI credits are unavailable. Check billing for the configured chat provider.";
    if (error.status === 401) return "AI authentication failed. Check the configured chat API key.";
    if (error.status === 403 || error.status === 404) return "The configured AI model is unavailable. Check the model setting.";
    if (error.status === 400) return "The AI service rejected the chat request. Check the model name and request settings.";
    if (error.status === 429) return "The AI service rate limit was reached. Please try again later.";
  }
  if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
    return "The AI service timed out. Please try again.";
  }
  return "The answer could not be generated. Please try again.";
}

export async function createChatJob(input: {
  customerId: string;
  question: string;
  lang: Lang;
  host: string;
  birthDate: string;
  birthTime: string;
  placeId: string;
}) {
  const id = randomUUID();
  await sql(
    `insert into chat_jobs (id, customer_id, question, lang, host, birth_date, birth_time, place_id, status)
     values ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')`,
    [id, input.customerId, input.question, input.lang, input.host, input.birthDate, input.birthTime, input.placeId],
  );
  return id;
}

export async function readChatJob(jobId: string, customerId: string) {
  const rows = await sql<ChatJobRow>(
    `select id, customer_id, question, lang, host, birth_date, birth_time, place_id, status, answer, sources, provider, model, error_type, error_message
     from chat_jobs where id = $1 and customer_id = $2`,
    [jobId, customerId],
  );
  return rows[0] ?? null;
}

export async function runChatJob(jobId: string) {
  const claimed = await sql<ChatJobRow>(
    `update chat_jobs
     set status = 'running', started_at = now()
     where id = $1 and status = 'pending'
     returning id, customer_id, question, lang, host, birth_date, birth_time, place_id, status, answer, sources, provider, model, error_type, error_message`,
    [jobId],
  );
  const job = claimed[0];
  if (!job) return;
  const started = Date.now();
  try {
    const history = await sql<{ role: "user" | "assistant"; content: string }>(
      `select role, content from
        (select role, content, created_at, sequence_number from chat_messages where customer_id = $1 order by created_at desc, sequence_number desc limit 10) recent
       order by created_at, sequence_number`,
      [job.customer_id],
    );
    const chart = chatChart(job.birth_date, job.birth_time, job.place_id);
    const lang = isLang(job.lang) ? job.lang : "en";
    const answer = await answerChat({ question: job.question, history, chart, lang, hosts: [job.host] });
    const inserted = await sql<{ id: string }>(
      `insert into chat_messages (id, customer_id, role, content, sources, created_at)
       select entries.id, c.id, entries.role, entries.content, entries.sources, clock_timestamp()
       from chat_customers c cross join
         (values ($1::text, 'user', $3::text, '[]', 0), ($4::text, 'assistant', $5::text, $6::text, 1))
         as entries(id, role, content, sources, position)
       where c.id = $2 and c.birth_date = $7 and c.birth_time = $8 and c.place_id = $9
       order by entries.position
       returning id`,
      [randomUUID(), job.customer_id, job.question, randomUUID(), answer.text, JSON.stringify(answer.sources),
        job.birth_date, job.birth_time, job.place_id],
    );
    if (inserted.length !== 2) throw new Error("Chat details changed before the answer was saved");
    await sql(
      `update chat_jobs
       set status = 'done', answer = $2, sources = $3, provider = $4, model = $5, error_type = null, error_message = null, finished_at = now()
       where id = $1`,
      [job.id, answer.text, JSON.stringify(answer.sources), answer.provider, answer.model],
    );
    console.info("chat_answer_ok", { provider: answer.provider, model: answer.model, ms: Date.now() - started, jobId: job.id });
  } catch (error) {
    const errorType = chatErrorType(error);
    const message = failureMessage(error);
    await sql(
      `update chat_jobs
       set status = 'failed', error_type = $2, error_message = $3, finished_at = now()
       where id = $1`,
      [job.id, errorType, message],
    );
    console.error("chat_answer_failed", {
      jobId: job.id,
      errorType,
      status: error instanceof GrokRequestError ? error.status : undefined,
      ms: Date.now() - started,
    });
  }
}

import { composeChatAnswer } from "./chat-answer";
import { replyLanguage, type ChatChartFacts } from "./chat-context";
import { neDigits } from "./jyotish/sambat";
import type { Lang } from "./site";

type Message = { role: "user" | "assistant"; content: string };

export class GrokRequestError extends Error {
  constructor(public readonly status: number, public readonly detail: string) {
    super(`Grok returned HTTP ${status}${detail ? `: ${detail}` : ""}`);
    this.name = "GrokRequestError";
  }
}

export function grokModel() {
  return process.env.GROK_CHAT_MODEL?.trim() || "grok-4.3";
}

export function grokConfigured() {
  return Boolean(process.env.GROK_API_KEY?.trim());
}

function withPageDigits(text: string, lang: Lang) {
  if (lang === "en") return text;
  return text.replace(/[0-9]/g, (digit) => neDigits(digit));
}

export async function answerChat(input: {
  question: string;
  history: Message[];
  chart: unknown;
  lang: Lang;
}) {
  const composed = composeChatAnswer({
    question: input.question,
    history: input.history,
    chart: input.chart as ChatChartFacts & { lagna?: { id?: string; ne?: string; en?: string } },
    lang: input.lang,
  });
  const lang = replyLanguage(input.question, input.lang);
  return { text: withPageDigits(composed.text, lang), sources: composed.sources };
}

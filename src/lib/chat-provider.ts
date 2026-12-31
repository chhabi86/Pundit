import { isDevHost, isProdHost } from "./deployment";

export type ChatProvider = "openai" | "grok";

function hostName(host: string | null | undefined) {
  return (host ?? "").split(",")[0]?.split(":")[0]?.trim().toLowerCase() ?? "";
}

export function chatProvider(hosts: Array<string | null | undefined> = []): ChatProvider {
  const names = hosts.map(hostName).filter(Boolean);
  if (names.some((host) => isProdHost(host))) return "grok";
  const deployment = process.env.MANDAV_DEPLOYMENT?.trim().toLowerCase() ?? "";
  if (deployment === "prod" || deployment === "production") return "grok";
  if (process.env.MANDAV_WORKER_SECRET?.trim() && deployment !== "dev") return "grok";
  const onDev = deployment === "dev" || names.some((host) => isDevHost(host));
  if (!onDev) return "grok";
  const requested = process.env.CHAT_PROVIDER?.trim().toLowerCase();
  if (requested === "grok" || requested === "openai") return requested;
  return process.env.OPENAI_API_KEY?.trim() ? "openai" : "grok";
}

export function openaiModel() {
  return process.env.OPENAI_CHAT_MODEL?.trim() || "gpt-6.2-sol";
}

export function chatProviderConfigured(provider: ChatProvider) {
  if (provider === "openai") return Boolean(process.env.OPENAI_API_KEY?.trim());
  return Boolean(process.env.GROK_API_KEY?.trim());
}

type ModelOutput = {
  output_text?: string;
  output?: { type?: string; content?: { type?: string; text?: string }[] | string }[];
  choices?: { message?: { content?: string | { type?: string; text?: string }[] } }[];
};

export function parseModelText(data: ModelOutput) {
  const fromOutput = data.output?.flatMap((item) => {
    if (item.type && item.type !== "message") return [];
    if (typeof item.content === "string") return [item.content];
    return (item.content ?? [])
      .filter((part) => part.type === "output_text" || part.type === "text" || !part.type)
      .map((part) => part.text ?? "");
  }).join("").trim() ?? "";
  const choice = data.choices?.[0]?.message?.content;
  const fromChoice = typeof choice === "string" ? choice : (choice ?? []).map((part) => part.text ?? "").join("");
  return fromOutput || data.output_text?.trim() || fromChoice.trim();
}

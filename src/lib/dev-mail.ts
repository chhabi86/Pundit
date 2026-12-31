import { DEV_MAIL_TO, isDevSite } from "@/lib/deployment";
import { markChatCodesDelivered } from "@/lib/chat-auth";
import { pendingOutboxDeliveries } from "@/lib/outbox-deliveries";
import { markEmailDelivered } from "@/lib/premium";
import { markMailDelivered } from "@/lib/registration-mail";

export type DevMailResult = {
  sent: number;
  configured: boolean;
  messageIds: string[];
};

type CloudflareSendResponse = {
  success?: boolean;
  result?: {
    message_id?: string;
    delivered?: string[];
    queued?: string[];
    permanent_bounces?: string[];
  } | null;
};

function cloudflareConfig() {
  const token = process.env.DEV_CLOUDFLARE_API_TOKEN?.trim() ?? "";
  const account = process.env.DEV_CLOUDFLARE_ACCOUNT_ID?.trim() ?? "";
  return token && account ? { token, account } : null;
}

async function sendCloudflareMail(
  message: { to: string; from: string; subject: string; text: string },
  fetchImpl: typeof fetch,
) {
  const config = cloudflareConfig();
  if (!config) return null;
  const response = await fetchImpl(
    `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(config.account)}/email/sending/send`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${config.token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        to: message.to,
        from: message.from,
        subject: message.subject,
        text: message.text,
      }),
      signal: AbortSignal.timeout(8000),
    },
  );
  const body = (await response.json().catch(() => null)) as CloudflareSendResponse | null;
  const messageId = body?.result?.message_id?.trim() ?? "";
  const bounced = body?.result?.permanent_bounces?.includes(message.to) ?? false;
  if (!response.ok || body?.success !== true || !messageId || bounced) {
    console.error("dev mail was not accepted", { status: response.status, to: message.to });
    return null;
  }
  return messageId;
}

export async function flushDevOutbox(fetchImpl: typeof fetch = fetch): Promise<DevMailResult> {
  if (!(await isDevSite())) return { sent: 0, configured: false, messageIds: [] };
  if (!cloudflareConfig()) {
    console.error("dev mail is not configured");
    return { sent: 0, configured: false, messageIds: [] };
  }

  const deliveries = await pendingOutboxDeliveries();
  const sentIds: string[] = [];
  const messageIds: string[] = [];
  for (const item of deliveries) {
    if (item.to !== DEV_MAIL_TO) {
      console.error("dev mail refused a recipient other than the dev inbox");
      continue;
    }
    try {
      const messageId = await sendCloudflareMail(item, fetchImpl);
      if (!messageId) continue;
      sentIds.push(item.id);
      messageIds.push(messageId);
      console.info("dev mail accepted", { id: item.id, messageId, to: item.to, kind: item.kind });
    } catch (error) {
      console.error("dev mail send failed", { id: item.id, to: item.to, error: error instanceof Error ? error.name : "error" });
    }
  }
  if (sentIds.length) {
    await markEmailDelivered(sentIds);
    await markMailDelivered(sentIds);
    await markChatCodesDelivered(sentIds);
  }
  return { sent: sentIds.length, configured: true, messageIds };
}

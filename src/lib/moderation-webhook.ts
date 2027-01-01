import { createHmac } from "node:crypto";
import { workerSecret } from "@/lib/premium";

export type ModerationPingType =
  | "registration"
  | "provider_offering"
  | "provider_image"
  | "temple_puja"
  | "premium_request"
  | "content_report";

export function moderationWebhookUrl() {
  return process.env.MODERATION_WEBHOOK_URL?.trim() || "";
}

export function signModerationBody(secret: string, rawBody: string, timestamp: number) {
  const signature = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  return `t=${timestamp},v1=${signature}`;
}

async function postOnce(url: string, rawBody: string, signature: string) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-mandav-signature": signature,
    },
    body: rawBody,
    signal: AbortSignal.timeout(3000),
  });
  console.info(response.status);
  return response.ok;
}

export async function notifyModerationPending(type: ModerationPingType, id: string, createdAt = new Date().toISOString()) {
  const { isDevSite } = await import("@/lib/deployment");
  if (await isDevSite()) return;
  const secret = await workerSecret();
  const url = moderationWebhookUrl();
  if (!secret || !id || !url) return;
  const rawBody = JSON.stringify({
    event: "moderation.pending",
    type,
    id,
    created_at: createdAt,
  });
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signModerationBody(secret, rawBody, timestamp);
  try {
    const ok = await postOnce(url, rawBody, signature);
    if (!ok) await postOnce(url, rawBody, signature);
  } catch {
    try {
      await postOnce(url, rawBody, signature);
    } catch {
      // The user submission already succeeded. Do not log the error body or secret.
    }
  }
}

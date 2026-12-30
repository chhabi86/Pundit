import { headers } from "next/headers";

export const DEV_HOST = "bajgain-jotish-dev.apps.grok.bot";
export const DEV_MAIL_TO = "chhabisharma02@gmail.com";

export function isDevHost(host: string | null | undefined) {
  const name = (host ?? "").split(":")[0]?.trim().toLowerCase() ?? "";
  return name === DEV_HOST || name.endsWith(`.${DEV_HOST}`);
}

export async function requestHost() {
  try {
    return (await headers()).get("host") ?? "";
  } catch {
    return "";
  }
}

export async function isDevSite() {
  if (process.env.MANDAV_DEPLOYMENT?.trim() === "dev") return true;
  return isDevHost(await requestHost());
}

export async function siteAdminKey() {
  if (await isDevSite()) return process.env.DEV_BAJGAIN_ADMIN_KEY?.trim() ?? "";
  return process.env.BAJGAIN_ADMIN_KEY?.trim() ?? "";
}

export async function siteWorkerSecret() {
  if (await isDevSite()) return process.env.DEV_MANDAV_WORKER_SECRET?.trim() ?? "";
  return process.env.MANDAV_WORKER_SECRET?.trim() ?? "";
}

export async function devMailRecipient(contact: string) {
  if (!(await isDevSite())) return contact;
  return contact.includes("@") ? DEV_MAIL_TO : contact;
}

export function formatDevMailSubject(original: string, subject: string, dev: boolean) {
  if (!dev || !original.includes("@")) return subject;
  return `[DEV → ${original}] ${subject}`;
}

export async function devMailSubject(original: string, subject: string) {
  return formatDevMailSubject(original, subject, await isDevSite());
}

import { headers } from "next/headers";

export const DEV_HOST = "bajgain-jotish-dev.apps.grok.bot";
export const DEV_MAIL_TO = "chhabisharma02@gmail.com";
const PROD_HOSTS = ["bajgain-jotish.apps.grok.bot", "mandavpanchang.com", "www.mandavpanchang.com"];

export function isDevHost(host: string | null | undefined) {
  const name = hostName(host);
  return name === DEV_HOST || name.endsWith(`.${DEV_HOST}`);
}

export function isProdHost(host: string | null | undefined) {
  const name = hostName(host);
  return PROD_HOSTS.some((prod) => name === prod || name.endsWith(`.${prod}`));
}

function hostName(host: string | null | undefined) {
  return (host ?? "").split(",")[0]?.split(":")[0]?.trim().toLowerCase() ?? "";
}

export function requestHostNames(request: Request) {
  return [
    request.headers.get("host"),
    request.headers.get("x-forwarded-host"),
    new URL(request.url).host,
  ];
}

function deploymentName() {
  return process.env.MANDAV_DEPLOYMENT?.trim().toLowerCase() ?? "";
}

export function devChatSkipSignInEnabled(hosts: Array<string | null | undefined>) {
  const names = hosts.map((host) => hostName(host)).filter(Boolean);
  if (names.some((host) => isProdHost(host))) return false;
  const deployment = deploymentName();
  if (deployment === "prod" || deployment === "production") return false;
  if (process.env.MANDAV_WORKER_SECRET?.trim()) return false;
  return deployment === "dev";
}

export function devChatCodeRevealEnabled(hosts: Array<string | null | undefined>) {
  const names = hosts.map((host) => hostName(host)).filter(Boolean);
  if (names.length === 0) return false;
  if (names.some((host) => isProdHost(host))) return false;
  const deployment = deploymentName();
  if (deployment === "prod" || deployment === "production") return false;
  const prodSecret = Boolean(process.env.MANDAV_WORKER_SECRET?.trim());
  if (prodSecret && deployment !== "dev") return false;
  if (deployment === "dev") return true;
  const devSecret = Boolean(process.env.DEV_MANDAV_WORKER_SECRET?.trim());
  return devSecret && !prodSecret;
}

export async function requestHost() {
  try {
    return (await headers()).get("host") ?? "";
  } catch {
    return "";
  }
}

export async function isDevSite() {
  const host = await requestHost();
  if (isProdHost(host)) return false;
  const deployment = deploymentName();
  if (deployment === "prod" || deployment === "production") return false;
  if (process.env.MANDAV_WORKER_SECRET?.trim() && deployment !== "dev") return false;
  if (deployment === "dev") return true;
  return isDevHost(host);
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

import { isDevSite, requestHost } from "./deployment";

export async function designCatalogAllowed() {
  if (await isDevSite()) return true;
  const host = (await requestHost()).split(":")[0]?.trim().toLowerCase() ?? "";
  return host === "localhost" || host === "127.0.0.1";
}

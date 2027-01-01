export const BLOCKED_PROVIDERS_KEY = "mandav_blocked_providers";

export function readBlockedProviders(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BLOCKED_PROVIDERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function writeBlockedProviders(ids: string[]) {
  window.localStorage.setItem(BLOCKED_PROVIDERS_KEY, JSON.stringify([...new Set(ids)]));
  window.dispatchEvent(new Event("mandav-blocked-providers"));
}

export function blockProvider(id: string) {
  writeBlockedProviders([...readBlockedProviders(), id]);
}

export function unblockProvider(id: string) {
  writeBlockedProviders(readBlockedProviders().filter((item) => item !== id));
}

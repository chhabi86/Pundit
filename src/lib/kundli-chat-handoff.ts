export const KUNDLI_CHAT_HANDOFF_KEY = "mandav_kundli_chat";
export const KUNDLI_CHAT_HANDOFF_EVENT = "mandav-kundli-chat";

export type KundliChatBirth = {
  date: string;
  time: string;
  placeId: string;
};

export function parseKundliChatBirth(raw: string | null): KundliChatBirth | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as { date?: unknown; time?: unknown; placeId?: unknown };
    const date = typeof value.date === "string" ? value.date : "";
    const time = typeof value.time === "string" ? value.time : "";
    const placeId = typeof value.placeId === "string" ? value.placeId : "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time) || !placeId) return null;
    return { date, time, placeId };
  } catch {
    return null;
  }
}

export function sameKundliChatBirth(left: KundliChatBirth | null | undefined, right: KundliChatBirth | null | undefined) {
  return Boolean(left && right && left.date === right.date && left.time === right.time && left.placeId === right.placeId);
}

export function readKundliChatBirth(): KundliChatBirth | null {
  if (typeof sessionStorage === "undefined") return null;
  return parseKundliChatBirth(sessionStorage.getItem(KUNDLI_CHAT_HANDOFF_KEY));
}

export function writeKundliChatBirth(birth: KundliChatBirth) {
  if (typeof sessionStorage === "undefined") return;
  sessionStorage.setItem(KUNDLI_CHAT_HANDOFF_KEY, JSON.stringify(birth));
  if (typeof window !== "undefined") window.dispatchEvent(new Event(KUNDLI_CHAT_HANDOFF_EVENT));
}

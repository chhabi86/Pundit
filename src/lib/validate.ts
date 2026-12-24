const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[+0-9][0-9\s().-]{6,20}$/;

export function clean(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export function cleanMultiline(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n/g, "\n").trim().slice(0, max);
}

export function isEmail(value: string): boolean {
  return EMAIL.test(value);
}

export function isPhone(value: string): boolean {
  return PHONE.test(value);
}

export function isDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function isTime(value: string): boolean {
  return /^\d{2}:\d{2}$/.test(value);
}

export function contactOk(email: string, phone: string): "ok" | "missing" | "email" | "phone" {
  if (!email && !phone) return "missing";
  if (email && !isEmail(email)) return "email";
  if (phone && !isPhone(phone)) return "phone";
  return "ok";
}

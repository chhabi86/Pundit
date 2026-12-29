import { BS_END_YEAR, BS_START_YEAR } from "@/lib/jyotish/bs-calendar";
import { bsMonthLength, bsToAd } from "@/lib/jyotish/sambat";
import { isDate } from "@/lib/validate";

export const AD_TABLE_START = bsToAd(BS_START_YEAR, 1, 1);
export const AD_TABLE_END = bsToAd(BS_END_YEAR, 12, bsMonthLength(BS_END_YEAR, 12));

export function adDaySupported(day: string) {
  return isDate(day) && day >= AD_TABLE_START && day <= AD_TABLE_END;
}

export function adMonthDays(year: number, month: number) {
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const prefix = `${year}-${String(month).padStart(2, "0")}`;
  return Array.from({ length }, (_, index) => `${prefix}-${String(index + 1).padStart(2, "0")}`).filter(adDaySupported);
}

export function patroDayFromParams(params: { day?: string; bsYear?: string; bsMonth?: string; adYear?: string; adMonth?: string }, fallback: string) {
  if (params.day && adDaySupported(params.day)) return params.day;
  const adYear = Number(params.adYear);
  const adMonth = Number(params.adMonth);
  if (Number.isInteger(adYear) && Number.isInteger(adMonth) && adMonth >= 1 && adMonth <= 12) {
    const days = adMonthDays(adYear, adMonth);
    if (days.length) return days[0];
  }
  const year = Number(params.bsYear);
  const month = Number(params.bsMonth);
  if (Number.isInteger(year) && Number.isInteger(month) && year >= BS_START_YEAR && year <= BS_END_YEAR && month >= 1 && month <= 12) {
    return bsToAd(year, month, 1);
  }
  return fallback;
}

export function formatGregorian(day: string) {
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${months[Number(day.slice(5, 7)) - 1]} ${Number(day.slice(8))}, ${day.slice(0, 4)}`;
}

const WEEKDAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const WEEKDAYS_HI = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];

export function selectedPatroDate(day: string, lang: "en" | "ne" | "hi", bsLabel: string, varaNe: string, weekday: number) {
  if (lang === "en") return `${WEEKDAYS_EN[weekday]}, ${formatGregorian(day)}`;
  const date = bsLabel.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]);
  if (lang === "hi") return `${date}, ${WEEKDAYS_HI[weekday]}`;
  return `${date}, ${varaNe}`;
}

export function gregorianMonthName(day: string) {
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${months[Number(day.slice(5, 7)) - 1]} ${day.slice(0, 4)}`;
}

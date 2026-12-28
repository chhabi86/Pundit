import { BS_END_YEAR, BS_START_YEAR } from "@/lib/jyotish/bs-calendar";
import { bsToAd } from "@/lib/jyotish/sambat";
import { isDate } from "@/lib/validate";

export function patroDayFromParams(params: { day?: string; bsYear?: string; bsMonth?: string; adYear?: string; adMonth?: string }, fallback: string) {
  if (params.day && isDate(params.day)) return params.day;
  const adYear = Number(params.adYear);
  const adMonth = Number(params.adMonth);
  if (Number.isInteger(adYear) && Number.isInteger(adMonth) && adYear >= 1944 && adYear <= 2034 && adMonth >= 1 && adMonth <= 12) {
    return `${adYear}-${String(adMonth).padStart(2, "0")}-01`;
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

export function gregorianMonthName(day: string) {
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${months[Number(day.slice(5, 7)) - 1]} ${day.slice(0, 4)}`;
}

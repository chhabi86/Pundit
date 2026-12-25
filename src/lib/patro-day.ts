import { BS_END_YEAR, BS_START_YEAR } from "@/lib/jyotish/bs-calendar";
import { bsToAd } from "@/lib/jyotish/sambat";
import { isDate } from "@/lib/validate";

export function patroDayFromParams(params: { day?: string; bsYear?: string; bsMonth?: string }, fallback: string) {
  const year = Number(params.bsYear);
  const month = Number(params.bsMonth);
  if (Number.isInteger(year) && Number.isInteger(month) && year >= BS_START_YEAR && year <= BS_END_YEAR && month >= 1 && month <= 12) {
    return bsToAd(year, month, 1);
  }
  if (params.day && isDate(params.day)) return params.day;
  return fallback;
}

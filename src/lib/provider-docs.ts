import { birthPlaceFromId } from "./birth-place";
import { computeKundli } from "./jyotish/chart";
import { sunriseAt } from "./jyotish/ephemeris";
import { windowsForDay } from "./jyotish/muhurta-bhaskar";
import { isAdhikaMasa } from "./jyotish/lagan";
import { placeById } from "./places";
import { premiumPrintSignature } from "./premium-signature";
import { brandName, type Lang } from "./site";

export const GRAHA_JAP = [
  { id: "surya", en: "Sun", ne: "सूर्य", hi: "सूर्य", mantra: "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः", count: 7000 },
  { id: "chandra", en: "Moon", ne: "चन्द्र", hi: "चन्द्र", mantra: "ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः", count: 11000 },
  { id: "mangal", en: "Mars", ne: "मंगल", hi: "मंगल", mantra: "ॐ क्रां क्रीं क्रौं सः भौमाय नमः", count: 10000 },
  { id: "budha", en: "Mercury", ne: "बुध", hi: "बुध", mantra: "ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः", count: 9000 },
  { id: "guru", en: "Jupiter", ne: "बृहस्पति", hi: "बृहस्पति", mantra: "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः", count: 19000 },
  { id: "shukra", en: "Venus", ne: "शुक्र", hi: "शुक्र", mantra: "ॐ द्रां द्रीं द्रौं सः शुक्राय नमः", count: 16000 },
  { id: "shani", en: "Saturn", ne: "शनि", hi: "शनि", mantra: "ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः", count: 23000 },
  { id: "rahu", en: "Rahu", ne: "राहु", hi: "राहु", mantra: "ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः", count: 18000 },
  { id: "ketu", en: "Ketu", ne: "केतु", hi: "केतु", mantra: "ॐ स्रां स्रीं स्रौं सः केतवे नमः", count: 17000 },
] as const;

export type DocField = {
  key: string;
  label_en: string;
  label_ne: string;
  label_hi: string;
  type: "text" | "date" | "time" | "place";
};

export type DocTemplate = {
  id: string;
  slug: string;
  name_en: string;
  name_ne: string;
  name_hi: string;
  languages: string;
  fields_json: string;
  layout_json: string;
  engine: string;
  active: boolean;
};

function label(lang: Lang, en: string, ne: string, hi: string) {
  if (lang === "hi") return hi;
  if (lang === "ne") return ne;
  return en;
}

function clock(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
}

export function renderProviderDocument(input: {
  template: DocTemplate;
  values: Record<string, string>;
  lang: Lang;
  providerName: string;
}) {
  const layout = JSON.parse(input.template.layout_json || "{}") as {
    title_en?: string;
    title_ne?: string;
    title_hi?: string;
    intro_en?: string;
    intro_ne?: string;
    intro_hi?: string;
  };
  const title = label(input.lang, layout.title_en || input.template.name_en, layout.title_ne || input.template.name_ne, layout.title_hi || input.template.name_hi);
  const intro = label(input.lang, layout.intro_en || "", layout.intro_ne || "", layout.intro_hi || "");
  const lines: string[] = [title, intro].filter(Boolean);
  const place = placeById(input.values.placeId || "np-bagmati");

  if (input.template.engine === "cheena") {
    const birth = birthPlaceFromId(place.id, input.values.date, input.values.time || "12:00");
    if (birth) {
      const chart = computeKundli({
        date: input.values.date,
        time: input.values.time || "12:00",
        latitude: birth.latitude,
        longitude: birth.longitude,
        utcOffsetMinutes: birth.utcOffsetMinutes,
        place: birth.place,
      });
      lines.push(`${label(input.lang, "Name", "नाम", "नाम")}: ${input.values.name || "—"}`);
      lines.push(`${label(input.lang, "Birth", "जन्म", "जन्म")}: ${input.values.date} ${input.values.time || ""} · ${place.city}`);
      if (chart.china) {
        lines.push(`${label(input.lang, "Lagna", "लग्न", "लग्न")}: ${input.lang === "en" ? chart.lagnaRashi.en : chart.lagnaRashi.ne}`);
        lines.push(`${label(input.lang, "Nakshatra", "नक्षत्र", "नक्षत्र")}: ${input.lang === "en" ? chart.moonNakshatra.en : chart.moonNakshatra.ne}`);
      }
    }
  } else if (input.template.engine === "graha_jap") {
    const rise = sunriseAt(place, input.values.date);
    lines.push(`${label(input.lang, "Name", "नाम", "नाम")}: ${input.values.name || "—"}`);
    lines.push(`${label(input.lang, "Birth", "जन्म", "जन्म")}: ${input.values.date || "—"} ${input.values.time || ""}`);
    lines.push(`${label(input.lang, "Place", "स्थान", "स्थान")}: ${place.city}`);
    lines.push(`${label(input.lang, "Local sunrise", "स्थानीय सूर्योदय", "स्थानीय सूर्योदय")}: ${rise ? clock(rise, place.timeZone) : "—"}`);
    lines.push(label(input.lang, "Graha | Mantra | Jap count", "ग्रह | मन्त्र | जप संख्या", "ग्रह | मंत्र | जप संख्या"));
    for (const graha of GRAHA_JAP) {
      const name = input.lang === "en" ? graha.en : input.lang === "hi" ? graha.hi : graha.ne;
      lines.push(`${name} | ${graha.mantra} | ${graha.count}`);
    }
  } else if (input.template.engine === "lagan_patra" || input.template.engine === "bibaha_patra") {
    const kind = input.template.engine === "bibaha_patra" ? "bibaha" : "bratabandha";
    const day = input.values.date;
    const adhika = isAdhikaMasa(place, day);
    const result = windowsForDay(day, place, kind, adhika);
    const rise = sunriseAt(place, day);
    if (input.template.engine === "bibaha_patra") {
      lines.push(`${label(input.lang, "Groom", "वर", "वर")}: ${input.values.groom || "—"}`);
      lines.push(`${label(input.lang, "Bride", "वधु", "वधू")}: ${input.values.bride || "—"}`);
    } else {
      lines.push(`${label(input.lang, "Name", "नाम", "नाम")}: ${input.values.name || "—"}`);
      lines.push(`${label(input.lang, "Ceremony", "कार्य", "कार्य")}: ${input.values.ceremony || "—"}`);
    }
    lines.push(`${label(input.lang, "Date", "मिति", "तिथि")}: ${day}`);
    lines.push(`${label(input.lang, "Place", "स्थान", "स्थान")}: ${place.city}`);
    lines.push(`${label(input.lang, "Local sunrise", "स्थानीय सूर्योदय", "स्थानीय सूर्योदय")}: ${rise ? clock(rise, place.timeZone) : "—"}`);
    if (!result.windows.length) {
      lines.push(label(input.lang, "No lagan window was found for this day.", "यस दिन लगन समय भेटिएन।", "इस दिन लग्न समय नहीं मिला।"));
    }
    for (const window of result.windows) {
      lines.push(`${clock(window.start, place.timeZone)} – ${clock(window.end, place.timeZone)}`);
    }
  } else {
    for (const [key, value] of Object.entries(input.values)) {
      if (value) lines.push(`${key}: ${value}`);
    }
  }

  lines.push(premiumPrintSignature(input.lang));
  lines.push(input.providerName);
  lines.push(brandName(input.lang));
  return { title, lines };
}

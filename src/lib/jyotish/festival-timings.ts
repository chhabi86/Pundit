import { addDays, localDate, localTime, weekdayIndex } from "../localtime";
import type { Place } from "../places";
import { NAKSHATRAS, TITHI_EN, TITHI_NE, YOGA_EN, nakshatraIndex, norm360, rashiIndex } from "./constants";
import { lagnaSidereal, sunriseAt, sunsetAt, sunMoonSidereal } from "./ephemeris";
import type { FestivalOccurrence } from "./major-festivals";
import { bhadraBlocked } from "./muhurta-bhaskar";
import { ghadiPala, sunriseTithiEnd } from "./panchang";
import { purnimantaMonthAt } from "./sambat";

export type FestivalTiming = {
  sunrise: string;
  tithi: string;
  nakshatra: string;
  sankranti: string;
  punya: string;
  sait: string;
  windows: string[];
  note: string;
  tithiSpan: string;
};

const LUNAR_NE: Record<string, string> = {
  Chaitra: "चैत्र",
  Vaishakha: "वैशाख",
  Jyeshtha: "ज्येष्ठ",
  Ashadha: "आषाढ",
  Shravana: "श्रावण",
  Bhadrapada: "भाद्रपद",
  Ashwin: "आश्विन",
  Kartik: "कार्तिक",
  Margashirsha: "मार्गशीर्ष",
  Pausha: "पौष",
  Magha: "माघ",
  Phalguna: "फाल्गुन",
};
const DIRECTION_EN = ["East", "South", "West", "North"];
const DIRECTION_NE = ["पूर्व", "दक्षिण", "पश्चिम", "उत्तर"];
const RAHU = [8, 2, 7, 5, 6, 4, 3];
const SANKRANTI_RASHI: Record<string, number> = { baisakh: 0, vishwakarma: 5, maghe: 9 };
const cache = new Map<string, FestivalTiming>();

function neDigits(value: string | number) {
  return String(value).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]);
}

function clock(date: Date, timeZone: string, lang: "en" | "ne" | "hi") {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(date);
  const hour = parts.find((part) => part.type === "hour")?.value ?? "";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "";
  const period = parts.find((part) => part.type === "dayPeriod")?.value ?? "";
  if (lang === "en") return `${hour}:${minute} ${period}`;
  const hour24 = Number(new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", hourCycle: "h23" }).format(date));
  const when = lang === "hi"
    ? hour24 < 4 || hour24 >= 19 ? "रात" : hour24 < 12 ? "सुबह" : hour24 < 16 ? "दोपहर" : "शाम"
    : hour24 < 4 || hour24 >= 19 ? "राति" : hour24 < 12 ? "बिहान" : hour24 < 16 ? "दिउँसो" : "बेलुका";
  return `${when} ${neDigits(hour)}:${neDigits(minute)}`;
}

function ghadiText(sunrise: Date, event: Date, lang: "en" | "ne" | "hi") {
  const value = ghadiPala(sunrise, event);
  if (lang === "hi") return `${neDigits(value.ghadi)} घड़ी ${neDigits(String(value.pala).padStart(2, "0"))} पल`;
  if (lang === "ne") return `${neDigits(value.ghadi)} घटी ${neDigits(String(value.pala).padStart(2, "0"))} पला`;
  return `${value.ghadi} ghadi ${String(value.pala).padStart(2, "0")} pala`;
}

function patroGhadi(sunrise: Date, event: Date, lang: "en" | "ne" | "hi") {
  const value = ghadiPala(sunrise, event);
  if (lang === "hi") return `${neDigits(value.ghadi)} घड़ी ${neDigits(value.pala)} पल`;
  if (lang === "ne") return `${neDigits(value.ghadi)} घडी ${neDigits(value.pala)} पला`;
  return `${value.ghadi} ghadi ${value.pala} pala`;
}

function findTithiEdge(from: Date, tithi: number, forward: boolean) {
  const step = (forward ? 1 : -1) * 20 * 60 * 1000;
  let cursor = from.getTime();
  const limit = from.getTime() + (forward ? 1 : -1) * 3 * 24 * 60 * 60 * 1000;
  while ((forward ? cursor < limit : cursor > limit) && tithiIndex(new Date(cursor)) === tithi) cursor += step;
  let lo = forward ? cursor - step : cursor;
  let hi = forward ? cursor : cursor - step;
  if (!forward) {
    lo = cursor;
    hi = cursor - step;
  }
  for (let i = 0; i < 28; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (tithiIndex(new Date(mid)) === tithi) {
      if (forward) lo = mid;
      else hi = mid;
    } else if (forward) hi = mid;
    else lo = mid;
  }
  return new Date(forward ? hi : lo);
}

function tithiSpanLine(place: Place, festival: FestivalOccurrence, lang: "en" | "ne" | "hi") {
  const sunriseInfo = sunriseTithiEnd(festival.day, place);
  const nextDay = addDays(festival.day, 1);
  const nextSunrise = sunriseAt(place, nextDay);
  const target = festival.tithi ?? sunriseInfo.tithi;
  const name = lang === "ne" ? TITHI_NE[target] : TITHI_EN[target];
  const clock = (event: Date) => {
    const time = localTime(event, place.timeZone);
    return lang === "ne" ? neDigits(time) : time;
  };
  const atSunrise = sunriseInfo.tithi === target;
  const start = atSunrise ? sunriseInfo.sunrise : findTithiEdge(sunriseInfo.sunrise, target, true);
  const end = atSunrise ? sunriseInfo.end : findTithiEdge(start, target, true);
  const parts: string[] = [];
  if (!atSunrise) {
    parts.push(lang === "ne" ? `${name} सुरु ${patroGhadi(sunriseInfo.sunrise, start, lang)}` : `${name} starts ${patroGhadi(sunriseInfo.sunrise, start, lang)}`);
  }
  if (end.getTime() > nextSunrise.getTime() && tithiIndex(nextSunrise) === target) {
    const nextEnd = sunriseTithiEnd(nextDay, place);
    const nextSpan = patroGhadi(nextEnd.sunrise, nextEnd.end, lang);
    parts.push(
      lang === "ne"
        ? `${name} दिनभर, भोलिपल्ट ${nextSpan} सम्म (${clock(nextEnd.end)})`
        : `${name} full day, then ${nextSpan} after next sunrise (${clock(nextEnd.end)})`,
    );
  } else {
    const span = patroGhadi(sunriseInfo.sunrise, end, lang);
    const kshaya = !atSunrise && end.getTime() < nextSunrise.getTime();
    parts.push(
      lang === "ne"
        ? `${name} ${span} सम्म (${clock(end)})${kshaya ? " · क्षय" : ""}`
        : `${name} until ${span} (${clock(end)})${kshaya ? " · kshaya" : ""}`,
    );
  }
  return parts.join(" · ");
}

function tithiIndex(date: Date) {
  const { sun, moon } = sunMoonSidereal(date);
  return Math.floor(norm360(moon - sun) / 12);
}

function findEnd(start: Date, same: (date: Date) => boolean) {
  const step = 20 * 60 * 1000;
  const limit = start.getTime() + 3 * 24 * 60 * 60 * 1000;
  let lo = start.getTime();
  let hi = lo + step;
  while (hi < limit && same(new Date(hi))) {
    lo = hi;
    hi += step;
  }
  if (hi > limit) hi = limit;
  for (let i = 0; i < 28; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (same(new Date(mid))) lo = mid;
    else hi = mid;
  }
  return new Date(hi);
}

function span(start: Date, end: Date, timeZone: string, lang: "en" | "ne" | "hi") {
  const startDay = localDate(start, timeZone);
  const endDay = localDate(end, timeZone);
  const startClock = clock(start, timeZone, lang);
  const endClock = clock(end, timeZone, lang);
  if (startDay === endDay) return `${startClock} – ${endClock}`;
  if (lang === "ne") return `${startClock} (${neDigits(startDay)}) – ${endClock} (${neDigits(endDay)})`;
  return `${startClock}, ${startDay} – ${endClock}, ${endDay}`;
}

function dayPart(sunrise: Date, sunset: Date, index: number, parts: number) {
  const length = (sunset.getTime() - sunrise.getTime()) / parts;
  return { start: new Date(sunrise.getTime() + index * length), end: new Date(sunrise.getTime() + (index + 1) * length) };
}

function clip(window: { start: Date; end: Date }, limit: { start: Date; end: Date }) {
  const start = new Date(Math.max(window.start.getTime(), limit.start.getTime()));
  const end = new Date(Math.min(window.end.getTime(), limit.end.getTime()));
  return end.getTime() - start.getTime() >= 5 * 60 * 1000 ? { start, end } : null;
}

function withoutRahu(window: { start: Date; end: Date }, rahu: { start: Date; end: Date }) {
  const pieces: { start: Date; end: Date }[] = [];
  const before = clip(window, { start: window.start, end: rahu.start });
  const after = clip(window, { start: rahu.end, end: window.end });
  if (before) pieces.push(before);
  if (after) pieces.push(after);
  if (!before && !after && (window.end <= rahu.start || window.start >= rahu.end)) pieces.push(window);
  return pieces;
}

function tithiSpan(sunrise: Date, tithi: number) {
  const start = tithiIndex(sunrise) === tithi ? sunrise : findEnd(sunrise, (date) => tithiIndex(date) !== tithi);
  const end = findEnd(start, (date) => tithiIndex(date) === tithi);
  return { start, end };
}

function ingressAt(place: Place, day: string, rashi: number) {
  let lo = sunriseAt(place, addDays(day, -1)).getTime();
  let hi = sunriseAt(place, addDays(day, 1)).getTime();
  for (let i = 0; i < 32; i += 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (rashiIndex(sunMoonSidereal(new Date(mid)).sun) === rashi) hi = mid;
    else lo = mid;
  }
  return new Date(hi);
}

function vrishabhaWindows(place: Place, start: Date, end: Date) {
  const windows: { start: Date; end: Date }[] = [];
  let open: Date | null = null;
  for (let time = start.getTime(); time <= end.getTime(); time += 4 * 60 * 1000) {
    const vrishabha = rashiIndex(lagnaSidereal(new Date(time), place.latitude, place.longitude)) === 1;
    if (vrishabha && !open) open = new Date(time);
    if (!vrishabha && open) {
      windows.push({ start: open, end: new Date(time) });
      open = null;
    }
  }
  if (open) windows.push({ start: open, end });
  return windows;
}

function bhadraFree(place: Place, start: Date, end: Date) {
  const windows: { start: Date; end: Date }[] = [];
  let open: Date | null = null;
  for (let time = start.getTime(); time <= end.getTime(); time += 10 * 60 * 1000) {
    const at = new Date(time);
    const lum = sunMoonSidereal(at);
    const blocked = bhadraBlocked(at, place, tithiIndex(at), rashiIndex(lum.moon));
    if (!blocked && !open) open = at;
    if (blocked && open) {
      windows.push({ start: open, end: at });
      open = null;
    }
  }
  if (open) windows.push({ start: open, end });
  return windows.filter((window) => window.end.getTime() - window.start.getTime() >= 10 * 60 * 1000);
}

function line(label: string, window: { start: Date; end: Date }, place: Place, lang: "en" | "ne" | "hi") {
  return `${label}: ${span(window.start, window.end, place.timeZone, lang)}`;
}

export function festivalTiming(place: Place, festival: FestivalOccurrence, lang: "en" | "ne" | "hi"): FestivalTiming {
  const key = `${place.id}:${place.timeZone}:${festival.id}:${festival.day}:${lang}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const sunrise = sunriseAt(place, festival.day);
  const sunset = sunsetAt(place, festival.day);
  const nextSunrise = sunriseAt(place, addDays(festival.day, 1));
  const lum = sunMoonSidereal(sunrise);
  const tithi = tithiIndex(sunrise);
  const nak = nakshatraIndex(lum.moon);
  const month = purnimantaMonthAt(place, festival.day);
  const tithiEnd = findEnd(sunrise, (date) => tithiIndex(date) === tithi);
  const nakEnd = findEnd(sunrise, (date) => nakshatraIndex(sunMoonSidereal(date).moon) === nak);
  const pakshaEn = tithi < 15 ? "Shukla" : "Krishna";
  const pakshaNe = tithi < 15 ? "शुक्ल" : "कृष्ण";
  const endClock = (event: Date) => {
    const sameDay = localDate(event, place.timeZone) === festival.day;
    if (sameDay) return clock(event, place.timeZone, lang);
    const next = localDate(event, place.timeZone);
    return lang === "ne" ? `${clock(event, place.timeZone, lang)} (${neDigits(next)})` : `${clock(event, place.timeZone, lang)}, ${next}`;
  };

  const timing: FestivalTiming = {
    sunrise: lang === "ne" ? `सूर्योदय ${clock(sunrise, place.timeZone, lang)}` : `Sunrise ${clock(sunrise, place.timeZone, lang)}`,
    tithi: lang === "ne"
      ? `${LUNAR_NE[month.lunarEn] ?? month.lunarNe} ${pakshaNe} ${TITHI_NE[tithi]} — ${ghadiText(sunrise, tithiEnd, lang)} सम्म (${endClock(tithiEnd)})`
      : `${month.lunarEn} ${pakshaEn} ${TITHI_EN[tithi]} until ${ghadiText(sunrise, tithiEnd, lang)} (${endClock(tithiEnd)})`,
    nakshatra: lang === "ne"
      ? `${NAKSHATRAS[nak].ne} — ${ghadiText(sunrise, nakEnd, lang)} सम्म (${endClock(nakEnd)})`
      : `${NAKSHATRAS[nak].en} until ${ghadiText(sunrise, nakEnd, lang)} (${endClock(nakEnd)})`,
    sankranti: "",
    punya: "",
    sait: "",
    windows: [],
    note: "",
    tithiSpan: tithiSpanLine(place, festival, lang),
  };

  const rahuPart = dayPart(sunrise, sunset, RAHU[weekdayIndex(festival.day)] - 1, 8);
  const abhijit = (() => {
    const mid = (sunrise.getTime() + sunset.getTime()) / 2;
    const half = (sunset.getTime() - sunrise.getTime()) / 30;
    return { start: new Date(mid - half), end: new Date(mid + half) };
  })();
  const vijay = dayPart(sunrise, sunset, 10, 15);
  const aparahna = dayPart(sunrise, sunset, 3, 5);
  const madhyahna = dayPart(sunrise, sunset, 2, 5);
  const purvahna = dayPart(sunrise, sunset, 1, 5);
  const pratah = dayPart(sunrise, sunset, 0, 5);
  const morningThird = { start: sunrise, end: new Date(sunrise.getTime() + (sunset.getTime() - sunrise.getTime()) / 3) };
  const pradosh = { start: sunset, end: new Date(sunset.getTime() + 144 * 60 * 1000) };
  const nightLength = nextSunrise.getTime() - sunset.getTime();
  const nishita = {
    start: new Date(sunset.getTime() + nightLength / 2 - nightLength / 30),
    end: new Date(sunset.getTime() + nightLength / 2 + nightLength / 30),
  };

  const addWindow = (labelEn: string, labelNe: string, window: { start: Date; end: Date } | null) => {
    if (!window) return;
    timing.windows.push(line(lang === "ne" ? labelNe : labelEn, window, place, lang));
  };

  if (festival.rule === "sankranti" && SANKRANTI_RASHI[festival.id] !== undefined) {
    const ingress = ingressAt(place, festival.day, SANKRANTI_RASHI[festival.id]);
    const base = ingress < sunrise ? sunriseAt(place, addDays(festival.day, -1)) : sunrise;
    timing.sankranti = lang === "ne"
      ? `संक्रान्ति ${clock(ingress, place.timeZone, lang)} · ${ghadiText(base, ingress, lang)}`
      : `Sankranti ${clock(ingress, place.timeZone, lang)} · ${ghadiText(base, ingress, lang)}`;
    const punya = {
      start: new Date(ingress.getTime() - 16 * 24 * 60 * 1000),
      end: new Date(ingress.getTime() + 16 * 24 * 60 * 1000),
    };
    timing.punya = lang === "ne"
      ? `पुण्यकाल ${span(punya.start, punya.end, place.timeZone, lang)}`
      : `Punya Kaal ${span(punya.start, punya.end, place.timeZone, lang)}`;
    timing.sait = timing.punya;
  }

  if (festival.id === "dashami") {
    const dashami = tithiSpan(sunrise, 9);
    const morning = clip({ start: sunrise, end: new Date((sunrise.getTime() + sunset.getTime()) / 2) }, dashami);
    const pieces = morning ? withoutRahu(morning, rahuPart) : [];
    for (const piece of pieces) addWindow("Tika window", "टीका साइत", piece);
    addWindow("Abhijit Muhurta", "अभिजित् मुहूर्त", clip(abhijit, dashami));
    addWindow("Vijay Muhurta", "विजय मुहूर्त", clip(vijay, dashami));
    addWindow("Aparahna Puja", "अपराह्ण पूजा", clip(aparahna, dashami));
    const direction = rashiIndex(lum.moon) % 4;
    timing.note = lang === "ne"
      ? `दशैं टीकाको दिशा: चन्द्रवास ${DIRECTION_NE[direction]}`
      : `Dashain tika direction: Chandra vaas ${DIRECTION_EN[direction]}`;
    timing.sait = timing.windows[0] ?? "";
  } else if (festival.id === "ghatasthapana") {
    const yoga = Math.floor(norm360(lum.sun + lum.moon) / (360 / 27));
    const blocked = NAKSHATRAS[nak].en === "Chitra" || YOGA_EN[yoga] === "Vaidhriti";
    const pratipada = tithiSpan(sunrise, 0);
    addWindow(blocked ? "Abhijit Muhurta" : "Kalash Sthapana", blocked ? "अभिजित् मुहूर्त" : "कलश स्थापना", clip(blocked ? abhijit : morningThird, pratipada));
    if (!timing.windows.length) {
      timing.note = lang === "ne"
        ? "प्रतिपदा कलश स्थापनाको समयमा छैन, त्यसैले साइत देखाइएको छैन।"
        : "Pratipada does not cover the Kalash Sthapana window, so no window is shown.";
    } else {
      timing.note = lang === "ne"
        ? blocked ? "बिहान चित्रा वा वैधृति छ, त्यसैले अभिजित् देखाइएको छ।" : "दिनको पहिलो तिहाइ, कलश स्थापना।"
        : blocked ? "Morning has Chitra or Vaidhriti, so Abhijit is shown." : "First third of the day for Kalash Sthapana.";
    }
    timing.sait = timing.windows[0] ?? "";
  } else if (festival.id === "bhai") {
    const dwitiya = tithiSpan(sunrise, 1);
    addWindow("Bhai Tika Abhijit", "भाइटिका अभिजित्", clip(abhijit, dwitiya));
    addWindow("Aparahna", "अपराह्ण", clip(aparahna, dwitiya));
    timing.sait = timing.windows[0] ?? "";
  } else if (festival.id === "laxmi") {
    const amavasya = tithiSpan(sunrise, 29);
    addWindow("Pradosh Kaal", "प्रदोष काल", clip(pradosh, amavasya));
    for (const window of vrishabhaWindows(place, sunset, nextSunrise)) addWindow("Vrishabha Lagna", "वृषभ लग्न", clip(window, amavasya));
    if (!timing.windows.length) {
      timing.note = lang === "ne"
        ? "औंसी साँझको पूजा समयमा छैन, त्यसैले साइत देखाइएको छैन।"
        : "Amavasya does not cover the evening puja window, so no window is shown.";
    }
    timing.sait = timing.windows[0] ?? "";
  } else if (festival.id === "shivaratri") {
    const chaturdashi = tithiSpan(sunrise, 28);
    addWindow("Nishita Kaal", "निशीथ काल", clip(nishita, chaturdashi));
    for (let prahar = 0; prahar < 4; prahar += 1) {
      addWindow(`Prahara ${prahar + 1}`, `प्रहर ${neDigits(prahar + 1)}`, clip({
        start: new Date(sunset.getTime() + (nightLength * prahar) / 4),
        end: new Date(sunset.getTime() + (nightLength * (prahar + 1)) / 4),
      }, chaturdashi));
    }
    if (!timing.windows.some((window) => window.startsWith("Nishita") || window.startsWith("निशीथ"))) {
      timing.note = lang === "ne"
        ? "चतुर्दशी निशीथमा छैन, त्यसैले निशीथ साइत देखाइएको छैन।"
        : "Chaturdashi does not cover Nishita, so no midnight window is shown.";
    }
    timing.sait = timing.windows[0] ?? "";
  } else if (festival.id === "janmashtami-smarta" || festival.id === "janmashtami-vaishnava") {
    addWindow("Nishita Kaal", "निशीथ काल", clip(nishita, tithiSpan(sunrise, 22)));
    if (!timing.windows.length) {
      timing.note = lang === "ne"
        ? "अष्टमी निशीथमा छैन, त्यसैले निशीथ साइत देखाइएको छैन।"
        : "Ashtami does not cover Nishita, so no midnight window is shown.";
    }
    timing.sait = timing.windows[0] ?? "";
  } else if (festival.id === "chhath") {
    timing.windows.push(lang === "ne" ? `सन्ध्या अर्घ्य: ${clock(sunset, place.timeZone, lang)}` : `Sandhya Arghya: ${clock(sunset, place.timeZone, lang)}`);
    timing.windows.push(lang === "ne" ? `उषा अर्घ्य: ${clock(nextSunrise, place.timeZone, lang)}` : `Usha Arghya: ${clock(nextSunrise, place.timeZone, lang)}`);
    timing.sait = timing.windows[0] ?? "";
  } else if (festival.id === "ram-navami") {
    const navamiWindow = clip(madhyahna, tithiSpan(sunrise, 8));
    addWindow("Madhyahna Puja", "मध्याह्न पूजा", navamiWindow);
    if (!navamiWindow) {
      timing.note = lang === "ne"
        ? "नवमी मध्याह्नअघि सकिन्छ, त्यसैले मध्याह्न पूजाको साइत देखाइएको छैन।"
        : "Navami ends before Madhyahna, so no noon puja window is shown.";
    }
    timing.sait = timing.windows[0] ?? "";
  } else if (festival.id === "basanta") {
    const panchami = tithiSpan(sunrise, 4);
    addWindow("Purvahna", "पूर्वाह्ण", clip(purvahna, panchami));
    addWindow("Madhyahna", "मध्याह्न", clip(madhyahna, panchami));
    timing.sait = timing.windows[0] ?? "";
  } else if (festival.id === "janai") {
    const purnima = tithiSpan(sunrise, 14);
    const daylight = clip({ start: sunrise, end: sunset }, purnima);
    if (daylight) {
      for (const window of bhadraFree(place, daylight.start, daylight.end).slice(0, 3)) addWindow("Bhadra-free", "भद्रा मुक्त", clip(window, purnima));
    }
    if (!timing.windows.length) {
      timing.note = lang === "ne"
        ? "पूर्णिमा दिनको भद्रा-मुक्त समयमा छैन, त्यसैले साइत देखाइएको छैन।"
        : "Purnima does not cover a Bhadra-free daylight window, so no window is shown.";
    }
    timing.sait = timing.windows[0] ?? "";
  } else if (festival.id === "holi") {
    const purnima = tithiSpan(sunrise, 14);
    addWindow("Pradosh", "प्रदोष", clip(pradosh, purnima));
    const night = clip({ start: sunset, end: nextSunrise }, purnima);
    if (night) {
      for (const window of bhadraFree(place, night.start, night.end).slice(0, 2)) addWindow("Bhadra-free", "भद्रा मुक्त", clip(window, purnima));
    }
    if (!timing.windows.length) {
      timing.note = lang === "ne"
        ? "पूर्णिमा साँझको पूजा समयमा छैन, त्यसैले साइत देखाइएको छैन।"
        : "Purnima does not cover the evening puja window, so no window is shown.";
    }
    timing.sait = timing.windows[0] ?? "";
  } else if (festival.id === "akshaya") {
    addWindow("Puja and Daan", "पूजा र दान", clip({ start: sunrise, end: madhyahna.end }, tithiSpan(sunrise, 2)));
    timing.sait = timing.windows[0] ?? "";
  } else if (festival.id === "teej") {
    const tritiya = tithiSpan(sunrise, 2);
    addWindow("Pratahkaal", "प्रातःकाल", clip(pratah, tritiya));
    addWindow("Pradosh Puja", "प्रदोष पूजा", clip(pradosh, tritiya));
    if (!timing.windows.length) {
      timing.note = lang === "ne"
        ? "तृतीया पूजा समयमा छैन, त्यसैले साइत देखाइएको छैन।"
        : "Tritiya does not cover the puja window, so no window is shown.";
    }
    timing.sait = timing.windows[0] ?? "";
  } else if (festival.id === "kag") {
    addWindow("Pradosh Kaal", "प्रदोष काल", pradosh);
    timing.sait = timing.windows[0] ?? "";
  } else if (!timing.sait) {
    const noteEn = festival.rule === "nishita" ? "Observe at Nishita / midnight." : festival.rule === "pradosh" ? "Observe in Pradosh / evening." : festival.rule === "sankranti" ? "Observe at the local solar ingress." : "Observe on the Udaya tithi at local sunrise.";
    const noteNe = festival.rule === "nishita" ? "निशीथ / मध्यरातमा मनाउने।" : festival.rule === "pradosh" ? "प्रदोष / साँझमा मनाउने।" : festival.rule === "sankranti" ? "स्थानीय सूर्य संक्रान्तिमा मनाउने।" : "स्थानीय सूर्योदयको उदय तिथिमा मनाउने।";
    timing.note = lang === "ne" ? noteNe : noteEn;
  }

  cache.set(key, timing);
  return timing;
}

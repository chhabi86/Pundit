import * as Astronomy from "astronomy-engine";
import { formatLocal, localDate } from "../localtime";
import type { Place } from "../places";
import { rohiniDateLabel } from "./rohini-surya";

export type EclipseBody = "solar" | "lunar";
export type EclipseKindName = "total" | "annular" | "partial" | "penumbral";

export type EclipseWindow = {
  body: EclipseBody;
  kind: EclipseKindName;
  visibleLocally: boolean;
  startUtc: Date;
  endUtc: Date;
  peakUtc: Date;
  startDay: string;
  endDay: string;
  peakDay: string;
  startClock: string;
  endClock: string;
  days: number;
  hours: number;
  minutes: number;
};

const cache = new Map<string, EclipseWindow[]>();

function observerOf(place: Place) {
  return new Astronomy.Observer(place.latitude, place.longitude, place.elevationMeters);
}

function clockOf(local: string) {
  return local.includes(",") ? (local.split(",").pop()?.trim() ?? local) : local;
}

function moonAltitude(date: Date, observer: Astronomy.Observer) {
  const equator = Astronomy.Equator(Astronomy.Body.Moon, date, observer, true, true);
  return Astronomy.Horizon(date, observer, equator.ra, equator.dec, "normal").altitude;
}

function moonVisibleDuring(start: Date, end: Date, observer: Astronomy.Observer) {
  const span = Math.max(0, end.getTime() - start.getTime());
  const steps = Math.max(1, Math.ceil(span / (15 * 60 * 1000)));
  for (let step = 0; step <= steps; step += 1) {
    const at = new Date(start.getTime() + (span * step) / steps);
    if (moonAltitude(at, observer) > 0) return true;
  }
  return false;
}

function solarKind(kind: Astronomy.EclipseKind): EclipseKindName {
  if (kind === Astronomy.EclipseKind.Total) return "total";
  if (kind === Astronomy.EclipseKind.Annular) return "annular";
  return "partial";
}

function lunarKind(kind: Astronomy.EclipseKind): EclipseKindName {
  if (kind === Astronomy.EclipseKind.Total) return "total";
  if (kind === Astronomy.EclipseKind.Partial) return "partial";
  return "penumbral";
}

function localSolarNear(peak: Date, observer: Astronomy.Observer) {
  const found = Astronomy.SearchLocalSolarEclipse(new Date(peak.getTime() - 2 * 86_400_000), observer);
  if (Math.abs(found.peak.time.date.getTime() - peak.getTime()) > 12 * 3_600_000) return null;
  if (!(found.obscuration > 0)) return null;
  return found;
}

function solarVisible(local: Astronomy.LocalSolarEclipseInfo) {
  return local.peak.altitude > 0 || local.partial_begin.altitude > 0 || local.partial_end.altitude > 0;
}

function globalSolarWindow(peak: Date, global: Astronomy.GlobalSolarEclipseInfo) {
  const observers: Astronomy.Observer[] = [];
  if (global.latitude != null && global.longitude != null) {
    observers.push(new Astronomy.Observer(global.latitude, global.longitude, 0));
  } else {
    for (let latitude = -60; latitude <= 60; latitude += 30) {
      for (let longitude = -180; longitude < 180; longitude += 30) {
        observers.push(new Astronomy.Observer(latitude, longitude, 0));
      }
    }
  }
  for (const observer of observers) {
    const local = localSolarNear(peak, observer);
    if (local && solarVisible(local)) {
      return { start: local.partial_begin.time.date, end: local.partial_end.time.date };
    }
  }
  return { start: peak, end: peak };
}

function toWindow(
  body: EclipseBody,
  kind: EclipseKindName,
  visibleLocally: boolean,
  startUtc: Date,
  endUtc: Date,
  peakUtc: Date,
  place: Place,
): EclipseWindow {
  const totalMinutes = Math.max(0, Math.round((endUtc.getTime() - startUtc.getTime()) / 60000));
  return {
    body,
    kind,
    visibleLocally,
    startUtc,
    endUtc,
    peakUtc,
    startDay: localDate(startUtc, place.timeZone),
    endDay: localDate(endUtc, place.timeZone),
    peakDay: localDate(peakUtc, place.timeZone),
    startClock: clockOf(formatLocal(startUtc, place.timeZone)),
    endClock: clockOf(formatLocal(endUtc, place.timeZone)),
    days: Math.floor(totalMinutes / (24 * 60)),
    hours: Math.floor((totalMinutes % (24 * 60)) / 60),
    minutes: totalMinutes % 60,
  };
}

function overlapsMonth(window: EclipseWindow, firstAd: string, lastAd: string) {
  return window.startDay <= lastAd && window.endDay >= firstAd;
}

export function eclipsesForMonth(firstAd: string, lastAd: string, place: Place) {
  const key = `${firstAd}:${lastAd}:${place.id}:${place.latitude}:${place.longitude}:${place.timeZone}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const observer = observerOf(place);
  const searchFrom = new Date(`${firstAd}T00:00:00Z`);
  searchFrom.setUTCDate(searchFrom.getUTCDate() - 2);
  const monthEnd = new Date(`${lastAd}T23:59:59Z`);
  monthEnd.setUTCDate(monthEnd.getUTCDate() + 2);
  const windows: EclipseWindow[] = [];

  let lunar = Astronomy.SearchLunarEclipse(searchFrom);
  while (lunar.peak.date <= monthEnd) {
    const semi = lunar.kind === Astronomy.EclipseKind.Penumbral ? lunar.sd_penum : lunar.sd_partial;
    const start = new Date(lunar.peak.date.getTime() - semi * 60_000);
    const end = new Date(lunar.peak.date.getTime() + semi * 60_000);
    const window = toWindow("lunar", lunarKind(lunar.kind), moonVisibleDuring(start, end, observer), start, end, lunar.peak.date, place);
    if (overlapsMonth(window, firstAd, lastAd)) windows.push(window);
    lunar = Astronomy.NextLunarEclipse(lunar.peak);
  }

  let solar = Astronomy.SearchGlobalSolarEclipse(searchFrom);
  while (solar.peak.date <= monthEnd) {
    const local = localSolarNear(solar.peak.date, observer);
    const visible = Boolean(local && solarVisible(local));
    const span = visible && local
      ? { start: local.partial_begin.time.date, end: local.partial_end.time.date }
      : globalSolarWindow(solar.peak.date, solar);
    const kind = visible && local ? solarKind(local.kind) : solarKind(solar.kind);
    const window = toWindow("solar", kind, visible, span.start, span.end, solar.peak.date, place);
    if (overlapsMonth(window, firstAd, lastAd)) windows.push(window);
    solar = Astronomy.NextGlobalSolarEclipse(solar.peak);
  }

  windows.sort((a, b) => a.startUtc.getTime() - b.startUtc.getTime());
  cache.set(key, windows);
  return windows;
}

export function eclipseOnDay(windows: EclipseWindow[], day: string) {
  return windows.filter((window) => day >= window.startDay && day <= window.endDay);
}

const KIND_NE: Record<EclipseKindName, string> = {
  total: "खग्रास",
  annular: "वलय",
  partial: "खण्डग्रास",
  penumbral: "उपछाया",
};

const KIND_EN: Record<EclipseKindName, string> = {
  total: "Total",
  annular: "Annular",
  partial: "Partial",
  penumbral: "Penumbral",
};

export function eclipseTitle(window: EclipseWindow, lang: "en" | "ne") {
  if (lang === "ne") {
    const name = window.body === "solar" ? "सूर्यग्रहण" : "चन्द्रग्रहण";
    const seen = window.visibleLocally ? "दृश्य" : "अदृश्य";
    return `${name} · ${KIND_NE[window.kind]} · ${seen}`;
  }
  const name = window.body === "solar" ? "Solar Eclipse" : "Lunar Eclipse";
  const seen = window.visibleLocally ? "visible locally" : "Not visible locally";
  return `${name} · ${KIND_EN[window.kind]} · ${seen}`;
}

export function eclipseBadge(window: EclipseWindow, lang: "en" | "ne") {
  if (lang === "ne") return window.body === "solar" ? "सूर्यग्रहण" : "चन्द्रग्रहण";
  return window.body === "solar" ? "Solar Eclipse" : "Lunar Eclipse";
}

export function eclipseDateLabel(day: string, lang: "en" | "ne") {
  return rohiniDateLabel(day, lang);
}

export function eclipseDurationLabel(window: EclipseWindow, lang: "en" | "ne") {
  const digits = (value: number) => (lang === "ne" ? String(value).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]) : String(value));
  if (lang === "ne") return `${digits(window.days)} दिन ${digits(window.hours)} घण्टा ${digits(window.minutes)} मिनेट`;
  return `${window.days} days ${window.hours} hours ${window.minutes} minutes`;
}

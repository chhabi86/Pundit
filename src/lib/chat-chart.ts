import { birthPlaceFromId } from "./birth-place";
import { buildChatKundali } from "./chat-kundali";
import { computeKundli, kundliText } from "./jyotish/chart";
import { localDate, localTime, localToUtc, nowInZone, zoneOffsetMs } from "./localtime";
import { isDate, isTime } from "./validate";

export function chatChart(date: string, time: string, placeId: string) {
  if (!isDate(date) || !isTime(time)) throw new Error("Enter a valid birth date and time.");
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date || Number(time.slice(0, 2)) > 23 || Number(time.slice(3)) > 59) {
    throw new Error("Enter a valid birth date and time.");
  }
  const place = birthPlaceFromId(placeId, date, time);
  if (!place) throw new Error("Choose a listed birthplace.");
  if (date > nowInZone(place.place.timeZone).date) throw new Error("The birth date cannot be in the future.");
  const instant = localToUtc(date, time, place.place.timeZone);
  const matches = (value: Date) => localDate(value, place.place.timeZone) === date && localTime(value, place.place.timeZone) === time;
  const offsets = [-2, 0, 2].map((days) => zoneOffsetMs(new Date(instant.getTime() + days * 86_400_000), place.place.timeZone));
  const localClock = new Date(`${date}T${time}:00Z`).getTime();
  const possible = new Set(offsets.map((offset) => localClock - offset)
    .filter((timestamp) => matches(new Date(timestamp))));
  if (!matches(instant) || possible.size !== 1) {
    throw new Error("This local birth time is ambiguous or does not exist due to a time-zone change. Please contact a Jyotish.");
  }
  const input = {
    date,
    time,
    latitude: place.latitude,
    longitude: place.longitude,
    utcOffsetMinutes: place.utcOffsetMinutes,
    place: place.place,
  };
  const chart = computeKundli(input);
  return {
    calculatedFor: place.label,
    summary: kundliText(input, place.label),
    lagna: chart.lagnaRashi,
    lagnaDegree: chart.lagnaDegree,
    moonNakshatra: chart.moonNakshatra,
    moonPada: chart.moonPada,
    positions: chart.positions.map((item) => ({
      name: item.nameEn,
      sign: item.rashiRoman,
      signNe: item.rashiNe,
      house: item.house,
      degree: item.degree,
      retrograde: item.retrograde,
    })),
    dasha: {
      mahadasha: chart.dasha.currentMahadasha,
      antardasha: chart.dasha.currentAntardasha,
    },
    houseSystem: chart.houseSystem,
    china: chart.china
      ? {
          lagna: chart.china.lagna,
          moonRashi: chart.china.moonRashi,
          birthNakshatra: chart.china.birthNakshatra,
          birthTithi: chart.china.birthTithi,
          vara: chart.china.vara,
        }
      : null,
    kundali: buildChatKundali(date, time, placeId),
  };
}

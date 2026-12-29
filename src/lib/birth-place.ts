import { localToUtc, zoneOffsetMinutes } from "./localtime";
import { isKnownPlace, placeById, placeLabel } from "./places";
import { isDate, isTime } from "./validate";

export function offsetForLocalBirth(date: string, time: string, timeZone: string): number {
  const instant = localToUtc(date, time || "12:00", timeZone);
  return zoneOffsetMinutes(instant, timeZone);
}

export function birthPlaceFromId(placeId: string, date: string, time: string, lang: "en" | "ne" | "hi" = "en") {
  if (!isKnownPlace(placeId) || !isDate(date)) return null;
  const clock = time && isTime(time) ? time : "12:00";
  const place = placeById(placeId);
  return {
    place,
    latitude: place.latitude,
    longitude: place.longitude,
    utcOffsetMinutes: offsetForLocalBirth(date, clock, place.timeZone),
    label: placeLabel(place, lang),
  };
}

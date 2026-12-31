import { cityByGeonameId, cityName, geonameIdFromPlaceId, placeIdForCity } from "./geonames-cities";
import { localToUtc, zoneOffsetMinutes } from "./localtime";
import { isKnownPlace, placeById, placeLabel, type Place } from "./places";
import { isDate, isTime } from "./validate";

export function offsetForLocalBirth(date: string, time: string, timeZone: string): number {
  const instant = localToUtc(date, time || "12:00", timeZone);
  return zoneOffsetMinutes(instant, timeZone);
}

export function cityBirthPlace(placeId: string): Place | null {
  const geonameId = geonameIdFromPlaceId(placeId);
  if (!geonameId) return null;
  const city = cityByGeonameId(geonameId);
  if (!city) return null;
  const parentId = placeIdForCity(city);
  const parent = parentId ? placeById(parentId) : null;
  return {
    id: placeId,
    country: parent?.country ?? city.country,
    countryNe: parent?.countryNe ?? city.country,
    city: city.name,
    cityNe: city.ne || city.name,
    cityHi: city.hi || city.name,
    latitude: city.latitude,
    longitude: city.longitude,
    elevationMeters: 0,
    timeZone: city.timeZone,
  };
}

export function isKnownBirthPlace(placeId: string) {
  return Boolean(cityBirthPlace(placeId)) || isKnownPlace(placeId);
}

export function birthPlaceFromId(placeId: string, date: string, time: string, lang: "en" | "ne" | "hi" = "en") {
  const cityPlace = cityBirthPlace(placeId);
  if (cityPlace) {
    if (!isDate(date)) return null;
    const clock = time && isTime(time) ? time : "12:00";
    const city = cityByGeonameId(geonameIdFromPlaceId(placeId));
    const parent = city ? placeById(placeIdForCity(city) ?? "") : null;
    const cityLabel = city ? cityName(city, lang) : cityPlace.city;
    const countryLabel = lang === "en" ? cityPlace.country : cityPlace.countryNe;
    return {
      place: cityPlace,
      latitude: cityPlace.latitude,
      longitude: cityPlace.longitude,
      utcOffsetMinutes: offsetForLocalBirth(date, clock, cityPlace.timeZone),
      label: parent ? `${cityLabel}, ${countryLabel}` : cityLabel,
    };
  }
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

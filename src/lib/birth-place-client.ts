import { placeById, placeLabel } from "./places";
import type { Lang } from "./site";

type CityPayload = { city?: { id: string; name: string; timeZone: string } };

export async function birthPlaceZone(placeId: string) {
  if (!placeId.startsWith("city:")) return placeById(placeId).timeZone;
  const payload = await fetch(`/api/cities?id=${encodeURIComponent(placeId)}`).then((response) => response.json()) as CityPayload;
  return payload.city?.timeZone || placeById("").timeZone;
}

export async function birthPlaceLabel(placeId: string, lang: Lang) {
  if (!placeId.startsWith("city:")) return placeLabel(placeById(placeId), lang);
  const payload = await fetch(`/api/cities?id=${encodeURIComponent(placeId)}&lang=${lang}`).then((response) => response.json()) as CityPayload;
  return payload.city?.name || placeLabel(placeById(placeId), lang);
}

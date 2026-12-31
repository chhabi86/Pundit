import { NextResponse } from "next/server";
import { cityExamplePlaceholder } from "@/lib/city-devanagari";
import { cityByGeonameId, cityName, cityPlaceId, exampleCity, geonameIdFromPlaceId, placeIdForCity, searchCities } from "@/lib/geonames-cities";
import { placeById } from "@/lib/places";
import { isLang } from "@/lib/site";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const langParam = url.searchParams.get("lang");
  const lang = isLang(langParam) ? langParam : "en";
  const id = url.searchParams.get("id") ?? "";
  const geonameId = geonameIdFromPlaceId(id);
  if (geonameId) {
    const city = cityByGeonameId(geonameId);
    if (!city) return NextResponse.json({ error: "City not found" }, { status: 404 });
    return NextResponse.json({ city: serialize(city, lang, placeIdForCity(city) ?? undefined) });
  }
  const placeId = url.searchParams.get("placeId") ?? "";
  const query = (url.searchParams.get("q") ?? "").slice(0, 80);
  if (!placeId) return NextResponse.json({ cities: [] });
  const cities = searchCities(placeId, query).map((city) => serialize(city, lang, placeId));
  const example = exampleCity(placeId);
  return NextResponse.json({
    cities,
    example: example ? cityExamplePlaceholder(localizeDigits(cityName(example, lang), lang), lang) : "",
  });
}

function localizeDigits(text: string, lang: "en" | "ne" | "hi") {
  if (lang === "en") return text;
  return text.replace(/[0-9]/g, (digit) => "०१२३४५६७८९"[Number(digit)]);
}

function serialize(city: NonNullable<ReturnType<typeof cityByGeonameId>>, lang: "en" | "ne" | "hi", placeId?: string) {
  const found = placeId ? placeById(placeId) : null;
  const parent = found && found.id === placeId ? found : null;
  return {
    id: cityPlaceId(city.id),
    name: localizeDigits(cityName(city, lang), lang),
    nameEn: city.name,
    latitude: city.latitude,
    longitude: city.longitude,
    timeZone: city.timeZone,
    placeId: parent?.id ?? "",
  };
}

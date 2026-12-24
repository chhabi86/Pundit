import { cookies } from "next/headers";
import { DEFAULT_PLACE_ID, placeById, type Place } from "./places";

export const PLACE_COOKIE = "bajgain_place";

export async function getPlace(): Promise<Place> {
  const store = await cookies();
  return placeById(store.get(PLACE_COOKIE)?.value ?? DEFAULT_PLACE_ID);
}

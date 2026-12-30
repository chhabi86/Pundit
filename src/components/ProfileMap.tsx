"use client";

import { DirectoryMap } from "@/components/DirectoryMap";
import { cityDirectionsQuery, directionsUrl, mapCopy } from "@/lib/maps";
import type { PublicListing } from "@/lib/directory-listings";
import type { Lang } from "@/lib/site";

export function ProfileMap({ listing, lang }: { listing: PublicListing; lang: Lang }) {
  const copy = mapCopy(lang);
  const query = cityDirectionsQuery(listing);
  const point =
    listing.map_latitude != null && listing.map_longitude != null
      ? { latitude: listing.map_latitude, longitude: listing.map_longitude }
      : null;
  if (!point && !query) return null;
  return (
    <section className="profile-map">
      <h2>{copy.location}</h2>
      {point ? (
        <DirectoryMap
          lang={lang}
          center={point}
          compact
          virtualCount={0}
          markers={[
            {
              id: listing.id,
              name: listing.full_name,
              kind: "registered",
              typeLabel: copy.registered,
              latitude: point.latitude,
              longitude: point.longitude,
              distanceLabel: query,
            },
          ]}
        />
      ) : null}
      <p>
        <a className="btn btn-ghost" href={directionsUrl(query)} rel="noreferrer">
          {copy.getDirections}
        </a>
      </p>
    </section>
  );
}

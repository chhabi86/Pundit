# Google Maps on the provider directories

`/pandits`, `/jyotish`, `/temples`, and each public profile can show a map. The map uses the Google Maps JavaScript API when a key is set. Until then the same screens use an OpenStreetMap map, so search still works.

This file has no secret values.

## Secret

The app reads `GOOGLE_MAPS_API_KEY` from its environment. A browser Maps key is public by design. Restrict it by HTTP referrer. Do not put the key in this repository.

`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is also accepted if that name is already in the host environment. Prefer `GOOGLE_MAPS_API_KEY` in Apps > App Secrets.

The published app picks up the key after it is saved. Until then visitors see the OpenStreetMap fallback.

## Create the key

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project.
3. Enable **Maps JavaScript API** for that project.
4. Create an API key under APIs & Services > Credentials.
5. Restrict the key:
   - Application restriction: HTTP referrers.
   - Referrers:
     - `https://mandavpanchang.com/*`
     - `https://bajgain-jotish.apps.grok.bot/*`
     - `http://127.0.0.1:*` and `http://localhost:*` if you test locally.
   - API restriction: Maps JavaScript API only.
6. Save the key as `GOOGLE_MAPS_API_KEY` in Apps > App Secrets (https://cursor.com/dashboard/apps/security/secrets).

The Maps script loads only when a visitor opens Map view or a profile map.

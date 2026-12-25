# BajgainJotish

BajgainJotish is a Vedic astrology site for Chhabi Sharma. The practice address is 112 Princess Street, Etna, Ohio. Visitors can read the Nepali patro and daily rashifal, ask a question, find a nearby Hindu temple, and request a Jyotish or pandit. BajgainJotish matches the request with a local practitioner and confirms the next step. There is no public booking fee.

The default location is Ohio (Etna), United States, America/New_York. Visitors can change country and state, province, or dzongkhag, including all 20 districts of Bhutan; the choice is remembered. English is the default language on a fresh visit, and Nepali can be switched on. The public pages are translated. Admin stays in English.

## Local development

```bash
npm install
npm run dev
```

Local data is stored in `.pglite/`. The published app uses Postgres through `DATABASE_URL`. Migrations in `migrations/` are applied on build.

## Calculation

Patro, panchang, kundli, and rashifal use sidereal positions with the Lahiri ayanamsa. The Vedic day starts at local sunrise for the chosen city.

Tithi, nakshatra, yoga, karana, and ghadi-pala follow the limb definitions in Siddhanta Shiromani (Bhaskara II, 1150 CE), Ganita branch. Planetary longitudes do not use that text’s medieval mean motions. Apparent geocentric longitudes come from astronomy-engine, then Lahiri is subtracted. The Lahiri value is anchored at 23.857092° for J2000 and advanced with IAU 2006 precession and nutation. It approximates Swiss Ephemeris `SE_SIDM_LAHIRI` and is not that program. Rahu and Ketu are the mean lunar nodes.

Bikram Sambat civil dates use the published month-length table from nepali-date-converter, with 1 Baisakh 2000 BS equal to 14 April 1943. Shaka dates use the Indian national calendar. Nepal Sambat uses the lunar month at local sunrise, counted from 879 CE, with the new year at Kartik Shukla Pratipada.

Stored daily rashifal is calculated for Etna, Ohio. Other cities are calculated when the page is opened. The owner can review, edit, and publish each day, or let generated days publish automatically. The public rashifal page states this method in English and Nepali. Source notes are in `src/lib/jyotish/method.ts`.

## Admin

Admin pages require a signed-in owner on a private or team publish. On a public publish, set `BAJGAIN_ADMIN_KEY` and enter that key on `/admin`.

Admin can manage questions, Jyotish bookings, pandit bookings, Jyotish and pandit profiles, temples, and rashifal. Sample Jyotish, pandit, and temple listings are labeled and can be replaced.

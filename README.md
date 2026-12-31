# MandavPanchang

MandavPanchang is a Vedic astrology site for Chhabi Sharma. The practice address is 112 Princess St, Etna, Ohio 43062. Visitors can read the Nepali patro and daily rashifal, ask a question, find a nearby Hindu temple, and request a Jyotish or pandit. MandavPanchang matches the request with a local practitioner and confirms the next step. There is no public booking fee.

The default location is Ohio, United States, America/New_York. Visitors can change country and state, province, or dzongkhag, including all 20 districts of Bhutan; the choice is remembered. English is the default language on a fresh visit, and Nepali can be switched on. The public pages are translated. Admin stays in English.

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

## Kundli assistant

The assistant at `/chat` uses the existing kundli calculator and a PDF-page text index of Jyotih Sara. Set `OPENAI_API_KEY` in the server environment and optionally `OPENAI_CHAT_MODEL` (default `gpt-6.1-terra`); never expose the key to the browser. The Responses API is called with `store: false`, but provider retention policies still apply. The model translates questions into search terms and answers using locally retrieved pages. Extraction and interpretations can be imperfect; page numbers are PDF page numbers, not printed page numbers.

Customer sign-in uses a separate email-code session and the existing `/api/premium/outbox` worker. The worker must deliver all outbox entries, including `purpose: "chat"`; chat codes expire after ten minutes. Saved birth details and conversations remain until the customer deletes their chat account. If detailed kundli is gated, the visitor must also unlock that existing feature.

For local testing without an email worker, configure a private `MANDAV_WORKER_SECRET` in `.env.local`, start the app, and request a sign-in code. From PowerShell in the project directory, retrieve the code for the email you entered:

```powershell
$email = Read-Host "Email used for chat sign-in"
$secret = ((Get-Content .env.local | Where-Object { $_ -like 'MANDAV_WORKER_SECRET=*' }) -split '=', 2)[1]
$outbox = Invoke-RestMethod -Uri 'http://127.0.0.1:39876/api/premium/outbox' -Headers @{ Authorization = "Bearer $secret" }
$outbox.deliveries | Where-Object { $_.purpose -eq 'chat' -and $_.to -eq $email } | Select-Object -Last 1 -ExpandProperty code
```

Replace the port if necessary. This exposes the code only in your terminal; keep the secret private and never expose the local outbox publicly. It does not send an email.

The committed index can be rebuilt with `python scripts/extract-jyotih-sara.py` after installing the Python `pypdf` package. Review extraction quality and book usage rights before deployment.
Run `npm run test:chat` for the chatbot's isolated tests; these mock the model and do not send customer data.

## Admin

Admin pages require a signed-in owner on a private or team publish. On a public publish, set `BAJGAIN_ADMIN_KEY` and enter that key on `/admin`.

Admin can manage questions, Jyotish bookings, pandit bookings, Jyotish and pandit profiles, temples, and rashifal. Sample Jyotish, pandit, and temple listings are labeled and can be replaced.

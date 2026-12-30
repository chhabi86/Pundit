# Mandav Panchang — Phase 0 modernization assessment

**Status:** Assessment only. No feature code is in this document’s pull request.  
**Audience:** The owner, and the people who will later implement approved phases.  
**Date:** 30 December 2026  
**Base:** `dev` at `a50b856` (after the dedicated staging environment).  
**Rule for later work:** Every later phase goes to `dev` first. Production (`main`, `mandavpanchang.com`) changes only after the owner tests the dev site and explicitly approves. The owner must approve each phase before the next one starts. See `docs/dev-workflow.md`.

This document is the Phase 0 deliverable the owner asked for before any Phase 1 code:

1. Existing architecture assessment  
2. Design and technical inconsistencies  
3. Proposed reusable component architecture  
4. Files and modules to be modified  
5. Implementation plan and regression risks  

It also includes a per-phase PR size estimate, the decisions that need the owner, and a calculation snapshot-test plan that proves Panchang, Kundli, Muhurta, and Matching outputs stay the same.

---

## Executive summary

Mandav Panchang is already a working multilingual site. It publishes Nepali Patro, daily Rashifal, Lagan and Sait, festivals, Ekadashi, Kundli and Cheena, matching, directories, registration, a provider portal, premium access, and an owner admin. The calculation engine, URLs, cookies, emails, and business rules are real and should be kept.

The modernization is a **presentation, navigation, form, and operations** project. It is not a rewrite of the astronomy, and it is not a change of stack.

What is strong today:

- Next.js 15 and React 19, with server pages and a Postgres database.
- English, Nepali, and Hindi, with `bajgain_lang` and `bajgain_place` cookies.
- A documented calculation method: Siddhanta limbs, astronomy-engine positions, Lahiri ayanamsa, whole-sign houses, Vimshottari dasha, and the owner’s book rules for Lagan, Matching, and gochar.
- Directories that already keep a 50-mile radius, show virtual providers worldwide, and offer list and map views.
- Provider self-edit on the public page, registration emails, and a machine moderation API.
- A separate dev site, so later visual work can be tested without touching production.

What the owner’s spec asks for, and what is missing or inconsistent:

- There is no single design system. Colors, type sizes, spacing, shadows, and page width differ from the spec, and many pages write their own styles and copy.
- The header is a long flat list of 16 links. The spec asks for grouped menus, a utility area, and an accessible mobile drawer.
- Home is a marketing hero plus a full month calendar in the sidebar. The spec asks for a daily dashboard and no dense month table on home.
- Kundli and Matching currently fill today’s date and time, and Kundli calculates a chart on first load. The spec says birth forms must not silently use today, and must not show a valid-looking chart for missing or invalid input.
- Ask, book, and register already save real requests, but they do not yet follow the review-and-confirm journeys, and the success screens do not show a reference number to the visitor.
- Admin uses a shared key (or the hosting sign-in on a private/team app). There is no MFA, no role split, and no audit log.
- Copy lives in several places: `src/lib/i18n.ts`, `src/lib/i18n-hi.ts`, inline page strings, and `copy()` calls. Some Hindi pages still show English basis text.
- Privacy text does not yet describe maps, geocoding, premium codes, provider sessions, or the moderation worker.

**Recommended path:** keep the current stack and calculation modules. Build tokens and shared components first. Restyle and reorganize screens in the seven phases below. Freeze calculation outputs with snapshot tests before any screen work that touches those pages.

**Review rule, decided by the owner:** clean registrations and other queued items stay auto-approved. A suspicious item is held, with decision `hold` and a reason note, and stays off the public site until the owner reviews it in `/admin`. The bot never rejects. Manual review of held items belongs to the owner. Section 7.2 records this decision and the planned Registrations view.

**Nothing in Phase 0 changes the live site.** Later phases start only after the owner approves this assessment and then each phase.

---

## 1. Existing architecture assessment

### 1.1 What the product is

Public brand: **Mandav Panchang** / **माण्डव पञ्चाङ्ग** / **माण्डव पंचांग**.  
Production hosts: `https://mandavpanchang.com` and `https://bajgain-jotish.apps.grok.bot`.  
Dev host: `https://bajgain-jotish-dev.apps.grok.bot`, with its own database, a `DEV / TEST SITE` banner, `noindex`, and mail redirected to the owner.

The site is a Next.js App Router application. Public pages live under `src/app/(public)/`. Admin lives under `src/app/admin/`. APIs live under `src/app/api/`. Shared UI is in `src/components/`. Domain logic is in `src/lib/`. Schema changes are numbered SQL files in `migrations/`. The iPhone and Android wrappers in `mobile/` open the live website; they are not a second product UI.

Default language is English. Default place is Etna, Ohio (`etna-oh`), the practice location. The place catalog currently lists 245 cities in 15 countries, each with coordinates and a time zone.

### 1.2 Stack (keep unless the owner approves a change)

| Layer | What is in use now |
| --- | --- |
| App | Next.js 15.5.9, React 19.1.0, TypeScript |
| Styling | Tailwind CSS 4 plus a large `src/app/globals.css` (about 1,024 lines) |
| Fonts | Cormorant Garamond, Source Sans 3, Noto Sans Devanagari, loaded with `next/font/google` |
| Database | Postgres via `pg`; PGlite is available for local/dev use |
| Astronomy | `astronomy-engine` 2.1.19 |
| Maps | Google Maps JavaScript API when `GOOGLE_MAPS_API_KEY` is set; otherwise Leaflet and OpenStreetMap tiles, loaded by the map components |
| Mail | Codes and notices go to a Worker outbox; the site does not show access codes in the browser |
| Tests | Node test runner via `tsx`, 32 test files under `scripts/`. No Playwright or other browser end-to-end suite in `package.json` |

There is no component library such as Radix or MUI. Shared look comes from CSS classes (`.shell`, `.card`, `.btn`, `.page-banner`, `.field`) and a handful of layout components.

### 1.3 Public routes to preserve

These URLs are part of the product and of search indexing. Later phases may change layout. They should keep the paths, titles, descriptions, canonicals, and hreflang.

| Path | Role today |
| --- | --- |
| `/` | Home: hero, service cards, six rashifal previews, month Patro in the sidebar |
| `/patro` | Full Nepali Patro and selected-day details |
| `/lagan` | Month Lagan and Sait, with optional family birth details |
| `/festivals` | Year festival list for the selected place |
| `/ekadashi` | Year Ekadashi list with ghadi, pala, vedha, and Parana |
| `/rashifal`, `/rashifal/[date]` | Daily readings and a short archive |
| `/kundli` | Birth chart and traditional Cheena |
| `/matching` | Ashtakoota matching |
| `/ask`, `/book`, `/contact` | Question, consultation booking, contact |
| `/pandits`, `/jyotish`, `/temples` | Directories, list or `?view=map` |
| `/pandits/[id]`, `/jyotish/[id]`, `/temples/[id]` | Public profiles |
| `/pandits/book` | Pandit booking |
| `/register`, `/register/pandit`, `/register/jyotish`, `/register/temple` | Registration |
| `/provider` | Provider sign-in and dashboard |
| `/services`, `/about`, `/privacy` | Static service, about, and privacy pages |
| `/jyotish/join`, `/pandits/join` | Older join forms, still routed and still in the sitemap |
| `/horoscope/[token]` | Shared appointment horoscope |

Admin routes, all `noindex`: `/admin`, `/admin/questions`, `/admin/contact`, `/admin/appointments`, `/admin/jyotish`, `/admin/pandits`, `/admin/pandit-bookings`, `/admin/temples`, `/admin/registrations`, `/admin/premium`, `/admin/providers`, `/admin/rashifal`, `/admin/content`, `/admin/settings`.

`robots.txt` allows the public site and disallows `/admin` and `/api/`. The sitemap lists the main public paths in English, Nepali, and Hindi (`?lang=`), plus approved profile URLs. Dev returns an empty sitemap and disallows all crawling.

### 1.4 Language and place

- `src/middleware.ts` reads `?lang=en|ne|hi`, sets request header `x-mandav-lang`, and stores cookie `bajgain_lang` for one year.
- `getLang()` uses that header, then the cookie, then English.
- `getPlace()` reads cookie `bajgain_place` and falls back to Etna, Ohio.
- `POST /api/place` and `POST /api/language` update those cookies.
- Place choice is a listed city, not a free GPS point. Mobile apps may ask for location and then choose the nearest listed place.
- Birth place is a separate control (`BirthPlaceFields`) on Kundli and Matching. On first open, that control starts from the site place cookie. Changing birth place can also reset the birth date and time to “now” in that city’s zone, unless the visitor has already edited the form.

The spec requires that current location and birthplace stay distinct, and that a missing city shows the actual reference location and time zone. Today the header picker shows a city name. Several result pages also print the IANA time zone (Ekadashi does; the place picker itself does not).

### 1.5 Calculation engine (do not modify for the redesign)

All of this stays as it is. UI work may call these modules. It may not change their math, tables, or interpretation rules.

| Area | Main modules |
| --- | --- |
| Method note | `src/lib/jyotish/method.ts` (`JYOTISH_METHOD`) |
| Ephemeris, Lahiri, sunrise | `src/lib/jyotish/ephemeris.ts` |
| Panchang limbs, ghadi, pala | `src/lib/jyotish/panchang.ts` |
| Bikram Sambat | `src/lib/jyotish/sambat.ts`, `bs-calendar.ts` |
| Day details, Panchak, eclipses, Rohini | `patro-day-details.ts`, `panchak.ts`, `eclipse.ts`, `rohini-surya.ts` |
| Festivals and timings | `festivals.ts`, `major-festivals.ts`, `festival-timings.ts`, `hindi-festivals.ts` |
| Ekadashi | `ekadashi.ts` |
| Lagan and Sait | `lagan.ts`, `muhurta-bhaskar.ts`, `jyotih-sara-lagna.ts`, `jyotih-sara-sait.ts`, `personal-sait.ts` |
| Kundli, Cheena, dasha | `chart.ts`, `china.ts`, `saral-kundli.ts`, `dasha.ts`, `dasha-phala.ts` |
| Matching | `matching.ts` (Ashtakoota / Jyotih Sara melapak) |
| Rashifal text | `rashifal.ts`, `rashifal-bank.ts`, `jyotih-sara-gochar.ts` |
| Civil time | `src/lib/localtime.ts`, `src/lib/birth-place.ts` |

Documented method, in short: tithi, nakshatra, yoga, karana, and ghadi/pala follow Siddhanta Shiromani limb definitions. Planet positions come from astronomy-engine, then Lahiri ayanamsa is subtracted. Rahu and Ketu are mean nodes. Bikram Sambat follows the published month-length table. Festivals use tithi at local sunrise and the Purnimanta month shown on the Patro. Book rules for Lagan, Matching, and gochar are recorded under `docs/reference-books/`.

Existing calculation tests already cover many of these modules (see section 8). They are necessary and not yet a full before/after snapshot of every public output.

### 1.6 Data the redesign must keep

Migrations `001` through `022` define the live schema. Important groups:

- Site content and settings: `site_profile`, `app_settings`, `app_secrets`
- Questions, appointments, contact messages, pandit bookings
- Rashifal days and entries
- Premium codes, sessions, phone requests, Premier users, access requests
- Directory listings, geocode cache, ritual prices, offerings, images, temple pujas, provider orders
- Mail outbox and submission log
- Older marketplace tables: `jyotish_profiles`, `pandit_profiles`, `temples`

Historical rows, share tokens, listing ids, and public profile URLs must survive a visual redesign. A listing id is part of `/pandits/[id]`, `/jyotish/[id]`, and `/temples/[id]`.

One practitioner listing can already hold both `pandit` and `jyotish` roles. Registration writes `status = 'pending'`. Public directories show `approved` listings with `consent_public = true`.

### 1.7 Accounts, sessions, and review

There are four different access paths:

1. **Visitor.** Language and place cookies. Optional premium cookie `bajgain_premium` after a one-time code.
2. **Provider.** Cookie `bajgain_provider`. Sign-in uses a one-time code sent through the Worker outbox. The session is accepted only when the contact matches an approved listing. Owner-edit APIs check `ownsListing`.
3. **Admin.** On a private or team hosted app, a signed-in owner identity can open admin. On the public site, the owner enters `BAJGAIN_ADMIN_KEY` (dev uses `DEV_BAJGAIN_ADMIN_KEY`). A signed `bajgain_admin` cookie then lasts 14 days. Admin mutations check same-origin. Login is rate-limited.
4. **Machine worker.** `MANDAV_WORKER_SECRET` (dev: `DEV_MANDAV_WORKER_SECRET`) protects the mail outbox and the moderation API.

Premium and provider codes are 6 digits, hashed at rest, limited to 5 attempts, and rate-limited by IP and by contact. The current code lifetime follows `ACCESS_HOURS = 24`. Phone codes are entered by the owner from `/admin/premium`; the Worker sends email codes only.

Registration, offerings, images, temple pujas, and Premier requests enter a pending queue. The moderation API already supports `approve`, `reject`, and `hold`. A hold leaves the item `pending`, stores `hold_note`, and sets `held_at`. `/admin/registrations` currently lists every registration in one stream and shows a short “Held by auto-review” line when `held_at` is set. It does not yet put held items first, and it does not require a hold reason.

**Decided review rule.** Clean items are auto-approved. Suspicious items are held with a reason note for the owner to review in `/admin`. The bot never rejects. Only the owner approves or rejects a held item. Held items stay hidden from the public directory. The public profile ribbon says “Registered with Mandav Panchang”. Temple fallback rows can still say “Verified temple listing”, which the new spec does not allow for bot-approved or unverified rows.

### 1.8 Integrations to preserve

- Google Maps key and the Leaflet fallback (`docs/google-maps.md`)
- OpenStreetMap Nominatim geocoding for listing addresses
- OpenStreetMap temple search, with the existing fallback list
- Worker outbox for premium codes, provider codes, registration received, and profile approved (`docs/worker-outbox.md`, `docs/premium-access-worker.md`)
- Moderation webhook with `X-Mandav-Signature` (`docs/moderation-api.md`)
- Premium print gating and the signed print mark
- Mobile bridge: location, share, reminders (`docs/mobile-apps.md`)
- SEO: `pageMetadata`, home canonical workaround, JSON-LD, `og.jpg`, sitemap, robots

### 1.9 Current visual system

`src/app/layout.tsx` already loads the three families named in the spec. The rest of the look is older and more decorative than the spec:

- Page background is warm paper `#fff6ea` with saffron, crimson, and teal radial washes.
- Tokens include `--indigo: #1e2952`, `--gold: #c9972c`, `--crimson: #9b1c31`, `--saffron: #9a3412`, `--teal: #0f766e`.
- Content width `.shell` is `min(1120px, 100% - 2rem)`.
- Cards have a 4px saffron top border, 1.1rem radius, and a noticeable shadow.
- Buttons are pill-shaped.
- Header, hero, and page banners use indigo-to-maroon gradients and a rainbow ornament line.
- Focus rings exist. A skip link exists. Many controls are usable, and a full WCAG 2.2 AA pass has not been recorded.

### 1.10 What already matches the spec in substance

These behaviors should be carried forward, then restyled:

- Three languages and the two preference cookies
- Place-based Panchang, Patro, Lagan, festivals, and Ekadashi
- Selected-day Patro details: tithi, nakshatra, yoga, karana, sunrise, sunset, planets, Panchak, transits, eclipses
- Lagan ceremonies already computed: Bibaha, Bratabandha, Pasni, Chudakarma, Griha Pravesh, plus the other existing sait kinds
- Ekadashi fields already computed: date, classification, tithi start and end, Dashami vedha, Parana, ghadi and pala, local zone
- Rashifal for 12 rashis, lucky color, lucky number (inside the reading text), namakshar, generated versus reviewed labels, and an archive for the default place
- Traditional Nepali Cheena layout and browser print
- Ashtakoota total, per-koota scores, and explanations
- Directory 50-mile radius, distance sort inputs, virtual-everywhere section, list/map toggle, registered versus map listings
- Dual Pandit and Jyotish roles on one profile
- Public-by-choice phone, email, and WhatsApp; consent required before a listing can be public
- Registration and approval emails
- Moderation hold fields (`held_at`, `hold_note`) and the pending queue
- Provider dashboard for profile, prices, offerings, pujas, and orders
- Rate limits and honeypots on public forms
- Dev/prod split

---

## 2. Design and technical inconsistencies

Each item below is a gap between the current site and the owner’s spec, or an internal inconsistency that later phases should clean up. None of these items is a request to change calculation results.

### 2.1 Design system

| Spec | Current site |
| --- | --- |
| Midnight Indigo `#1C2541`, Royal Maroon `#861F36`, Antique Gold `#B89552`, Warm Ivory `#FAF7F0`, Porcelain `#FFFFFF`, Deep Charcoal `#292D32` | Nearby but different values: indigo `#1e2952`, crimson `#9b1c31`, gold `#c9972c`, paper `#fff6ea`, ink `#24160f` |
| Spacing 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 | Mixed rem and Tailwind spacing, no shared scale |
| Max width about 1280px | `.shell` is 1120px |
| Subtle borders, restrained shadows, consistent radii | Gold borders, saffron card tops, large radii, stronger shadows |
| No heavy gradients or decoration | Body washes, hero gradients, ornament bar, festival gradients, China-scroll paper texture |
| Desktop type scale in the spec, plus mobile type | Many one-off `text-4xl` / `font-serif` headings; home H1 is not on the 48–56px scale |
| Pages use the system unless a documented exception exists | `globals.css` contains page-specific rules for Patro, festivals, Cheena, rashifal, and home |

Fonts already match the spec by family name. Licensing and hosting still need an owner decision (section 7).

### 2.2 Navigation and chrome

- Desktop nav is 16 bilingual links in one wrapping row: Home, Patro, Lagan, Festivals, Ekadashi, About, Services, Rashifal, Kundli, Matching, Ask, Jyotish, Pandits, Temples, Book, Contact.
- Spec groups: Home; Panchang (Patro, Lagan, Festivals, Ekadashi); Jyotish (Rashifal, Kundli, Matching, Ask); Directory (Pandit, Jyotish, Temple); Services; Book Consultation.
- Utility area should hold language, location, and account. Today language and place sit in the header, and Register is a separate saffron button. There is no visitor account. Provider sign-in is linked from Register and the footer.
- `menu` and `closeMenu` strings exist in i18n, and the header does not use a drawer. Small screens show a second wrapping link list.
- Header always shows Nepali plus English in parentheses on English pages. Hindi shows Hindi only. That pattern is a product choice to revisit when the nav is rebuilt, without dropping either script where the owner still wants both.
- Footer is a short contact block. It does not yet mirror the new information architecture.
- `PageBanner` is a title and lead. The spec asks for page heading plus breadcrumb.

### 2.3 Homepage

- Large marketing hero, then service cards, then six of twelve rashifal cards, then a full `PatroCalendar` in the sidebar.
- Spec wants a compact hero and a daily dashboard: today’s Panchang with location and time zone; today’s date in the supported calendars; tithi, nakshatra, sunrise, sunset; upcoming festivals and Ekadashi; quick links; Rashifal preview; consultations; find Pandit / Jyotish / Temple; author and methodology.
- Spec says home should not carry a dense annual or monthly table. The current sidebar calendar is that table.
- Methodology text already exists on About / i18n (`method` copy) and in `method.ts`. Home does not yet present a short credible author and method block.

### 2.4 Calendar pages

**Patro.** Calculations and day details are in place. Gaps: BS/AD labels and selectors are not yet one shared control; today / selected / festival / Ekadashi / Purnima / Amavasya marks exist in part and need a legend; mobile agenda view is missing; day cells are links, and arrow-key calendar navigation is not implemented; location is shown, time zone is not shown on every Patro surface.

**Lagan.** Month results exist, with book references in the lead. Gaps: results are not yet a ceremony-first layout with chronological cards for date, start, end, location, and conditions; family details are on the page rather than clearly progressive; personal forms currently receive today’s date and time as defaults.

**Festivals and Ekadashi.** Both pages work and keep local place. They use separate year selectors and separate card markup. Spec asks for one event-list template, year and month filters, upcoming then chronological order, and explicit BS/AD labels. Festivals currently filter by year. Ekadashi already shows place and time zone. Festival significance and observance text should stay, and the shared template must not drop timing details.

### 2.5 Rashifal

- Cards are a single column, not a 12-rashi grid.
- Icons are the text symbols already stored on each rashi, not one icon style.
- Lucky color is a pill. Lucky number is inside the generated paragraph, not a separate field on the card.
- Date, place, time zone, and generated versus reviewed labels are present.
- Archive exists for the default place (Etna). Other places compute a live day and do not show that stored archive.
- Expandable basis exists. On Hindi pages the reading can be Hindi while the basis falls back to English (`basis_en`), because stored entries have English and Nepali basis fields.
- Owner Rashifal content rules stay in force. A visual redesign must not invent readings, reviews, or ratings.

### 2.6 Kundli, Cheena, and Matching

This is the sharpest product conflict with the spec.

- `/kundli` passes today’s date and the current local time into `KundliForm`.
- On first load the form calls the chart API immediately and shows “Showing the kundli for the current date and time.”
- Birth place starts as the site place cookie.
- `/matching` fills both people’s dates and times with today and now.
- Ask marks birth date and time optional, and still fills them with today and now.
- Lagan personal forms receive the same now defaults.
- An existing test, `scripts/now-defaults.test.ts`, currently **requires** those now values. Changing the forms means changing that test on purpose, after the owner accepts the spec.

Other Kundli notes:

- Invalid API input returns 400 and the form shows a generic error. That part already avoids a fake chart.
- A sample Cheena for 14 April 1994, 06:30, Bagmati, is computed on the server and can appear before a real calculation. It is labeled as a sample. The spec says no valid-looking chart on missing or invalid input. The owner should confirm whether a clearly labeled sample may remain.
- Print uses the browser print dialog and existing premium print guards. There is no separate PDF file download.
- Historical time zone handling, coordinates, Lahiri, whole-sign houses, and Vimshottari must stay. Birth offset is computed from the city’s IANA zone and the entered local date and time (`offsetForLocalBirth`).

Matching already returns total, parts, reasons, and parihar text. Gaps: the two forms are stacked in one card rather than a shared birth form, side by side on desktop; indicators need an accessibility pass; print report is not a dedicated matching layout; results must keep the existing “no guarantee” tone.

### 2.7 Ask, book, and confirmation

- Ask, book, contact, and register disable the submit button while sending, which reduces double clicks. They do not use an idempotency key.
- On error, client forms generally keep field values. A full recoverable-error pass is still needed.
- Ask success does not show the stored question id. Booking success does not show the appointment id. Registration returns an id in JSON, and the form success state does not present it as a reference number.
- Booking confirmation can read as a completed match. Spec asks to distinguish a request from a confirmed appointment. Server status for a new appointment is `requested`.
- Spec journeys (privacy notice, review step, confirmation) are not separate steps today.
- `/book` and `/pandits/book` are two booking flows. Both must keep working.

### 2.8 Directories and profiles

Already present: country and city search, some ritual/service filters, 50-mile rule, virtual section, list and map, registered cards, profile layout, owner edit.

Gaps against the spec:

- Search is country plus listed city, plus a text query. ZIP and free state search are limited by the place catalog and geocoder.
- Result counts, a shared empty state, and “request a match” are incomplete or absent.
- Pandit, Jyotish, and temple cards are three components (`PanditCard`, `JyotishCard`, `RegisteredCard`) plus temple search markup.
- Temple copy still says “Verified temple listing” for fallback rows.
- No ratings are shown today, which matches the spec. Later UI must not add invented ratings or “identity verified” badges.
- Registered providers and OpenStreetMap temples must stay visually distinct.

### 2.9 Registration and provider portal

- Registration is three long forms, not a wizard.
- Required and optional fields are only partly marked.
- Birth date and age are collected. The public-versus-private split is only partly explained (phone, email, WhatsApp checkboxes, and a public consent box).
- Dual roles already work if the person checks both boxes.
- Success does not show a reference number. Emails already say the registration was received and is usually approved within minutes. That wording still fits a clean auto-approval. A held registration stays pending, so the confirmation and any later notice must not say the profile is already public.
- Provider portal today: sign-in, profile fields, virtual toggle, samagri, ritual prices, offerings, pujas, orders, document templates, link to the public page.
- Spec also lists preview, availability, appointment requests, approval status, and account settings. Unimplemented items must be labeled as such. Dead controls are not allowed.
- OTP already has expiry, attempt limits, and rate limits. A later security phase should review whether a 24-hour code lifetime is still acceptable.

### 2.10 Admin

- Layout is a wrapping link list, not the spec’s Dashboard / Registrations / Providers / Premium / Questions / Bookings / Content / Rashifal / Settings / Audit logs.
- Several older queues remain (Jyotish, Pandits, Temples, Pandit bookings, Contact, Appointments). They hold real data and cannot be dropped without a migration plan.
- Access is a shared key or hosting identity. There is one owner role. There is no MFA and no audit log table.
- `BAJGAIN_ADMIN_KEY` must keep working until the owner approves a migration.
- Destructive actions are not consistently confirmed.
- `/admin/registrations` shows hold text only as a small line inside the full list. Held registrations are not grouped, counted, or filtered, so the owner cannot find them quickly. Approve and Reject exist, and Reject does not ask for confirmation. The same small hold line appears on `/admin/providers` and `/admin/premium`.

### 2.11 Language, digits, and copy

- Central dictionaries cover a large share of chrome and form labels (about 300 keys in `i18n.ts`, with Hindi in `i18n-hi.ts`).
- Many pages still inline English, Nepali, and Hindi strings: festivals, Ekadashi, Lagan, Register, provider dashboard, privacy, about.
- Digit rule in the spec: Nepali digits on Nepali pages, English digits on English pages, Devanagari digits on Hindi pages. Several screens use `lang !== "en"` and therefore show Devanagari digits on both Nepali and Hindi. That matches Hindi and Nepali, and English stays Latin. The risk is mixed pages, not the Hindi digit choice itself.
- `KundliForm` treats `ne` as “not English” for some labels, so a Hindi visitor can see Nepali wording in the chart workings.
- Long Devanagari nav labels already wrap. A grouped nav and 360px width need a clipping check.
- Emails in `registration-mail.ts` are written per language. Other notices should be inventoried in Phase 1 so later i18n work can centralize them.

### 2.12 Accessibility, security, privacy, performance, SEO

**Accessibility.** Skip link, labels on many fields, `aria-current` on nav, and focus styles exist. Gaps: no drawer, limited keyboard support on the Patro grid, dense tables that scroll sideways, color pairs that have not been checked against WCAG 2.2 AA after a palette change, and no recorded test at 360 / 390 / 768 / 1024 / 1440.

**Security.** Parameterized SQL is the normal path. Public forms use honeypots and IP rate limits. Admin mutations check origin. Gaps for a later review, not for silent fixes in Phase 0:

- Shared admin key, no MFA, no RBAC
- Public form POST routes do not use the admin same-origin check
- No Content-Security-Policy or other security headers in `next.config.ts`
- `premium_codes.delivery_code` stores the code the Worker must send; that column needs a retention review
- Birth and contact data sit in questions, appointments, listings, and kundli requests; kundli calculation itself is request-time and is not stored as a chart archive
- No application audit log
- Error JSON is generally short; a later pass should confirm that stack traces never reach the browser
- Backup and recovery depend on the host database; the repo does not document a restore drill

**Privacy page.** Updated 29 December 2026. It covers language and place cookies, form submissions, and mobile location. It does not yet describe maps, geocoding, premium and provider cookies, one-time codes, the mail Worker, moderation, or how long records are kept. Phase 7 should align the page with actual behavior. This assessment does not rewrite the policy.

**Performance and SEO.** Indexed routes, titles, descriptions, canonicals, hreflang, sitemap, and robots exist and must be kept. Fonts are already the spec families via `next/font`. Home runs Patro and Rashifal work on each request. Maps load third-party scripts. No LCP / INP / CLS measurement is stored in the repo. Later phases should measure, not assume, the 2.5s / 200ms / 0.1 targets.

**Tests.** Calculation and API tests are useful. There is no browser end-to-end suite, no visual regression suite, and no committed screenshot baseline.

---

## 3. Proposed reusable component architecture

Build the system before restyling screens. Pages consume components. Pages do not invent a second palette.

### 3.1 Layers

```
tokens (CSS variables + type scale)
  -> primitives (Button, Field, Card, Badge, Dialog, Toast, Skeleton)
    -> patterns (Header, Footer, PageHeader, BirthDetailsForm, DirectoryToolbar, EventList)
      -> pages (thin route files that load data and compose patterns)
```

Calculation modules stay below the pages. A page may format a result. It may not recompute tithi, lagna, or koota scores in the browser.

### 3.2 Token source of truth

One file, proposed `src/styles/tokens.css`, imported by `globals.css`:

- Color: the six spec colors, plus semantic roles (text, muted, border, focus, danger, success) derived from those colors
- Type: families already loaded; desktop and mobile sizes from the spec
- Space: 4 through 64
- Radius, border, shadow: one small set
- Breakpoints: 360, 390, 768, 1024, 1280, 1440
- Layout: content max width 1280px

`globals.css` then shrinks to base elements and documented exceptions (Cheena print layout is the likely exception, because it is a traditional paper form).

### 3.3 Component inventory

| Component | Responsibility | Replaces or absorbs |
| --- | --- | --- |
| `SiteHeader` | Logo, grouped nav, utility area | `Header.tsx` |
| `NavDropdown` | Accessible disclosure menus | Flat nav links |
| `MobileDrawer` | Focus trap, Escape, labelled menu | Unused `menu` strings |
| `UtilityBar` | Language, current place, account links | `LanguageSwitcher`, `PlacePicker`, register button |
| `SiteFooter` | Grouped links, contact, disclaimer | `Footer.tsx` |
| `PageHeader` | H1, lead, breadcrumb | `PageBanner.tsx` |
| `Button` | Primary, secondary, ghost, danger | `.btn` variants |
| `Card` | Default surface | `.card` |
| `Field`, `FieldGroup`, `CheckboxGroup` | Labels, hints, errors | `.field`, `CheckboxGroup.tsx` |
| `DateSelect`, `TimeSelect` | Civil date and time, empty when optional | Native inputs with shared labels |
| `LocationSelect` | Current place for Panchang | `PlacePicker.tsx` |
| `BirthPlaceSelect` | Birth city, country, zone; never writes the site place cookie | `BirthPlaceFields.tsx` |
| `SearchFilterToolbar` | Directory query, filters, count, list/map | Parts of `LocalDirectory` and `TempleSearch` |
| `Tabs`, `Accordion` | Kundli sections, explanations | Ad hoc details/summary |
| `CalendarMonth` | Patro grid, legend, keyboard | `PatroCalendar.tsx` presentation |
| `DayAgenda` | Mobile Patro list | New, same day data |
| `DataTable` | Admin and dense results, with a mobile alternative | Admin tables, Cheena tables |
| `ProviderCard` | One card for pandit, jyotish, temple, virtual | `PanditCard`, `JyotishCard`, `RegisteredCard` |
| `ProviderProfile` | Shared public profile | `ListingDetail`, `ProviderProfile` |
| `Dialog`, `Toast` | Confirmations and save results | `window`-less inline messages |
| `Skeleton`, `EmptyState`, `ErrorState` | Loading, empty, failure | Scattered hint paragraphs |
| `ConfirmScreen` | Ask, book, register success with reference | Current success cards |
| `Pagination` | Long admin and directory lists | New, only where lists are long |
| `StatusBadge` | Pending, held, approved, rejected, requested, virtual, map listing | Ad hoc labels |
| `HeldReviewCard` | Hold reason, submitted details, owner Approve and Reject | Small hold line on admin cards |
| `EventList` | Festivals and Ekadashi | `FestivalBoard`, Ekadashi page markup |
| `BirthDetailsForm` | Date, time, city, country, zone; empty optional fields; no silent today | `KundliForm` fields, `MatchForm` fields, ask/book/lagan birth fields |
| `RashiCard` | Name, reading, color, number, namakshar | Rashifal article markup |
| `StepWizard` | Registration, and later ask/book review | `RegisterForm` |

### 3.4 Rules for using the system

- A page may override a token only with a short comment in the page or a note in this folder, and only for a documented reason (print Cheena is the expected case).
- Current place and birthplace use different components and different labels.
- If the visitor’s city is not in the catalog, the UI shows the reference city actually used and its time zone. It does not pretend the missing city was calculated.
- Virtual providers stay worldwide. Nearby registered providers stay inside 50 miles. Map listings stay labeled as map listings.
- Buttons that have no working action are not rendered.
- Sample or fallback content, if the owner keeps any, is labeled as sample or fallback.

### 3.5 Suggested folders (Phase 1, after approval)

- `src/styles/tokens.css`
- `src/components/ui/` for primitives
- `src/components/patterns/` for header, forms, directory, events
- Existing `src/components/*.tsx` stay until a page has moved, then unused files are removed in the same phase that replaces them

No new runtime dependency is required for this structure. A dialog or menu primitive can be built with existing React and CSS. If a later phase wants a library, that is an owner decision (section 7).

---

## 4. Files and modules to be modified

Phase 0 changes only this document. The lists below are the expected later touch set, so the owner can see the scope.

### 4.1 Leave unchanged unless a calculation bug is separately approved

`src/lib/jyotish/**`  
`src/lib/localtime.ts`  
`src/lib/birth-place.ts`  
`src/lib/patro-day.ts`  
`docs/reference-books/**`  
`migrations/001` through `022` (new migrations may be added later; old files stay)

UI phases may import these modules. They may not edit formulas, ayanamsa, house rules, dasha, Ashtakoota, festival rules, or Ekadashi rules.

### 4.2 Design system and chrome (Phases 1–2)

- `src/app/globals.css`, `src/app/layout.tsx`
- `src/app/(public)/layout.tsx`
- `src/components/Header.tsx`, `Footer.tsx`, `Logo.tsx`, `LanguageSwitcher.tsx`, `PlacePicker.tsx`, `PageBanner.tsx`
- `src/lib/i18n.ts`, `src/lib/i18n-hi.ts`, `src/lib/copy.ts`
- `src/middleware.ts` (cookie names stay)
- `src/lib/lang.ts`, `src/lib/place.ts`, `src/lib/site.ts`

### 4.3 Home and calendar (Phase 3)

- `src/app/(public)/page.tsx`, `patro/page.tsx`, `lagan/page.tsx`, `festivals/page.tsx`, `ekadashi/page.tsx`
- `src/components/PatroCalendar.tsx`, `PanchangCard.tsx`, `PatroJump.tsx`, `PatroDayScroll.tsx`, `LaganMonth.tsx`, `LaganPersonalForm.tsx`, `FestivalBoard.tsx`, `FestivalYearSelect.tsx`, `EkadashiYearSelect.tsx`, `SunriseGrahas.tsx`

### 4.4 Jyotish tools and consultation (Phase 4)

- `src/app/(public)/kundli/page.tsx`, `matching/page.tsx`, `rashifal/page.tsx`, `rashifal/[date]/page.tsx`, `ask/page.tsx`, `book/page.tsx`, `pandits/book/page.tsx`
- `src/components/KundliForm.tsx`, `KundliReport.tsx`, `ChinaScroll.tsx`, `MatchForm.tsx`, `BirthPlaceFields.tsx`, `QuestionForm.tsx`, `BookingForm.tsx`, `PanditBookingForm.tsx`, `PremiumAccessForm.tsx`, `PremiumPrintGuard.tsx`
- `scripts/now-defaults.test.ts` (expectations change only with the approved form behavior)
- Print CSS in `globals.css`

APIs `/api/kundli` and `/api/matching` keep their validation. The pages stop calling them until the visitor submits real birth details.

### 4.5 Directories, profiles, registration (Phase 5)

- `src/app/(public)/pandits/**`, `jyotish/**`, `temples/**`, `register/**`
- `src/components/LocalDirectory.tsx`, `TempleSearch.tsx`, `PanditCard.tsx`, `JyotishCard.tsx`, `RegisteredCard.tsx`, `DirectoryMap.tsx`, `DirectoryViewToggle.tsx`, `ListingDetail.tsx`, `ProviderProfile.tsx`, `ProviderOwnerEditor.tsx`, `RegisterForm.tsx`, `ProfileMap.tsx`
- `src/lib/directory-listings.ts`, `provider-distance.ts`, `maps.ts` (behavior stays; presentation moves)
- Copy keys `verifiedFallback` and related temple strings

Legacy `/jyotish/join` and `/pandits/join` stay reachable until the owner decides whether they redirect to `/register/...`.

### 4.6 Provider portal and admin (Phase 6)

- `src/app/(public)/provider/page.tsx`
- `src/components/ProviderDashboard.tsx`, `ProviderSignIn.tsx`
- `src/app/admin/**`, `src/components/admin/**`, especially `src/app/admin/registrations/page.tsx` and `src/components/admin/RegistrationManager.tsx`
- `src/app/admin/providers/page.tsx`, `src/components/admin/ProviderModeration.tsx`, `src/app/admin/premium/page.tsx` so held offerings, pictures, pujas, and Premier requests are findable the same way
- `src/lib/moderation.ts`, `src/app/api/moderation/decide/route.ts`, and `docs/moderation-api.md` so auto-review may approve or hold, and may not reject
- `src/lib/directory-listings.ts` (`listAllListings` already returns hold fields)
- `src/lib/admin-auth.ts`, `admin-guard.ts` (only after an auth decision)
- Provider APIs under `src/app/api/provider/**`
- `src/lib/registration-mail.ts` only if held-registration wording needs a clearer “still under review” sentence. Existing received and approved emails stay.

### 4.7 Hardening (Phase 7)

- `src/app/(public)/privacy/page.tsx`
- `src/lib/seo.ts`, `src/app/sitemap.ts`, `src/app/robots.ts` (preserve output)
- `next.config.ts` if security headers are approved
- `src/lib/spam.ts`, `premium.ts`, `registration-mail.ts`
- New test files for snapshots, accessibility checks, and end-to-end journeys

### 4.8 Out of scope unless the owner adds it

- `mobile/` native projects, except to confirm the WebView still opens the same URLs
- Calculation reference books
- Production publish

---

## 5. Implementation plan and regression risks

Work stays incremental. Each phase ends on the dev site. The next phase starts only after the owner approves.

### Phase 1 — Audit, inventory, design system

**Do:** Freeze calculation snapshots (section 8). Publish tokens. Build primitives and a short internal catalog page on dev only, or a Story-style route blocked from production indexing. Inventory every user-facing string. Record contrast for the new palette.

**Do not:** Restyle public pages yet, except the catalog.

**Risks:** Token rename breaks a page that still uses old hex values. Mitigation: keep old variables as aliases until Phase 2 finishes.  
**Exit:** Owner can see colors, type, buttons, fields, and cards on dev. Snapshot tests pass on unchanged outputs.

### Phase 2 — Header, footer, nav, language, location, templates

**Do:** Grouped nav, utility area, mobile drawer, footer, `PageHeader`, language and place persistence. Show time zone with the current place. Keep both cookies.

**Risks:** A menu hides a route; `?lang=` links break; drawer traps keyboard focus; mobile apps inherit a broken header. Mitigation: checklist of every current nav URL; cookie tests; 360px and 1440px screenshots.  
**Exit:** Every existing public URL is reachable in three languages. Cookies still work.

### Phase 3 — Home and calendar pages

**Do:** Daily dashboard on home. Patro legend, selectors, day panel, mobile agenda, keyboard movement. Lagan by ceremony. Shared festival and Ekadashi list. Same calculation calls as today.

**Risks:** Home loses a detail the owner still uses; Patro selected-day panel drops a field; Lagan regrouping changes which window is shown; festival month filter hides a date. Mitigation: field-by-field comparison against the current dev pages; snapshot tests.  
**Exit:** Owner compares old and new Patro, Lagan, festival, and Ekadashi results for the same place and date.

### Phase 4 — Kundli, Matching, Rashifal, consultation

**Do:** Shared `BirthDetailsForm`. Empty optional fields. No automatic chart. Tabs or sections for results. Cheena preserved. Matching side by side on desktop. Rashifal grid. Ask and book review steps, request-versus-confirmed wording, reference number, duplicate-submit guard.

**Risks:** Highest product risk. Visitors who used the “chart for now” shortcut will see an empty form. Print and premium gates can break. Hindi Cheena labels can regress. Mitigation: owner decision on the “now” chart before coding; print checks in Nepali; premium locked and unlocked passes.  
**Exit:** Known birth data reproduces the snapshot chart and matching scores. Invalid input shows an error and no chart.

### Phase 5 — Directories, profiles, registration

**Do:** Shared directory toolbar, card, and profile. Keep 50 miles and virtual-everywhere. Wizard registration. Public versus private fields. Reference number. Existing emails. Registration confirmation says the profile stays hidden until it is approved. A clean registration can still be auto-approved. A held registration stays pending.

**Risks:** A filter hides virtual providers; map and list disagree; wizard drops a required API field; dual-role profiles disappear from one directory; confirmation copy implies every registration is already public. Mitigation: distance tests already in `scripts/provider-distance.test.ts` and `scripts/directory-maps.test.ts`; register a dual-role test listing on dev; hold one test registration and confirm it stays off the public directory.  
**Exit:** Search, map, profile, owner edit, and registration still work on dev seed data. A held test registration is absent from `/pandits`, `/jyotish`, and `/temples`.

### Phase 6 — Provider portal and admin

**Do:** Portal sections that exist today, restyled. Unimplemented spec items labeled, not faked. Admin information architecture. Confirm destructive actions. Rebuild `/admin/registrations` around the decided review rule in section 7.2: held items first, hold reason visible, owner Approve and Reject. Apply the same hold visibility on Providers and Premium. Auto-review may approve a clean item or hold a suspicious one. Auto-review may not reject. Auth and MFA only if the owner has chosen an option. Shared admin key remains until that migration is approved.

**Risks:** Provider session lockout; admin key path broken; old queues hidden while rows still arrive; a held item is approved by the bot or rejected by the bot; the owner misses a hold because it sits in the full list. Mitigation: keep current login working; add new nav without deleting old routes until data is moved; refuse `reject` when `decided_by` is auto-review; require a non-empty hold note; put held registrations in their own list with a count.  
**Exit:** Provider can sign in and edit. Owner can open every current admin queue. On `/admin/registrations`, held items are listed first with the hold reason, and the owner can approve or reject each one.

### Phase 7 — Security, performance, accessibility, i18n, regression

**Do:** Privacy alignment, header review, OTP and retention review, i18n sweep, WCAG pass, viewport pass, performance measurement, full regression, snapshot comparison.

**Risks:** A late copy change alters a legal or method sentence; a performance change caches a personalized page. Mitigation: public pages that depend on cookies stay dynamic; method text changes only with owner review.  
**Exit:** Owner acceptance on dev, then a separate explicit approval before any `main` merge or production publish.

### Cross-phase regression risks

| Risk | Why it matters | Guard |
| --- | --- | --- |
| Calculation drift | A UI refactor edits a lib file by mistake | Snapshot tests; CODEOWNERS-style review of `src/lib/jyotish` |
| Lost URL or SEO tag | Nav or metadata rewrite | Sitemap and hreflang diff |
| Cookie rename | Returning visitors lose language or place | Keep `bajgain_lang` and `bajgain_place` |
| Directory rule change | 50-mile or virtual behavior shifts | Existing distance and map tests |
| Held item goes public | A held registration is treated as approved | Public directory queries stay limited to `approved`; hold leaves `status = pending` |
| Bot reject | Auto-review rejects an item the owner wanted to see | Decide API refuses reject from auto-review; owner Reject stays on `/admin` |
| Premium print | Gating or signature disappears | Locked and unlocked print checks |
| Email stop | Outbox kinds renamed | Registration mail tests |
| Dev seed mistaken for real providers | Screenshots look populated | Banner stays; production seed stays off |
| Mobile WebView | Header or place bridge breaks | Open Patro and place flow in the app shell after Phase 2 and Phase 3 |

---

## 6. Per-phase size estimate

Estimates are pull requests into `dev`, not calendar time. Each PR should be reviewable and testable on the dev site. Docs-only or snapshot-only PRs count.

| Phase | What lands | Rough PR count |
| --- | --- | --- |
| 0 | This assessment | 1 (this PR) |
| 1 | Snapshot harness; tokens; primitives; string inventory | 2–3 |
| 2 | Header and drawer; footer and page template; language and location | 2–3 |
| 3 | Home dashboard; Patro; Lagan; festivals and Ekadashi | 3–4 |
| 4 | Birth form and Kundli; Matching; Rashifal; Ask and Book | 3–4 |
| 5 | Directory framework; profiles; registration wizard | 3–4 |
| 6 | Provider portal; admin layout; held Registrations queue; auth migration only after a decision | 3–4 |
| 7 | Security and privacy; a11y and i18n; performance and full regression | 2–3 |

**Total after Phase 0:** about 18–25 pull requests into `dev`. A phase can use fewer PRs if the owner prefers larger reviews. It should not skip the snapshot harness. The held Registrations queue is part of Phase 6 and does not need a separate decision.

Phase 6 grows by one or two PRs if admin MFA is approved, because login, recovery, and the old key path need their own review.

---

## 7. Decisions needed from the owner

Section 7.2 is decided. The other items in this section still need the owner. They block or shape later phases. This assessment does not decide those open items.

### 7.1 Admin authentication and MFA

Today the public admin door is a shared key, plus a 14-day signed cookie. A private or team hosted app can also admit the signed-in owner.

Options to choose from later:

1. Keep the shared key, add MFA on top, and leave `BAJGAIN_ADMIN_KEY` working until cutover.  
2. Named owner accounts with password plus authenticator-app MFA, server-side session, and the shared key retired after a dated overlap.  
3. Hosting-platform sign-in as the only admin door, if the production app can be limited to the owner. The public site today does not receive that identity.

Also decide whether a second person ever needs a lesser admin role. Until then, one owner role is enough. The moderation Worker secret stays a machine secret, separate from human admin login.

### 7.2 Registration review — decided

**Owner decision:** “For manual review leave it to me, I will do it.”

This is decided. Later phases implement it. They do not reopen it.

**Rule**

- Clean registrations and other queued items stay auto-approved. That includes offerings, pictures, temple pujas, and Premier requests.
- A suspicious item is held. The moderation decision is `hold`, and the hold includes a reason note.
- A held item stays `pending`. It does not appear in the public directory, on a public profile, or as a public offering.
- The owner reviews held items manually in `/admin`.
- The bot never rejects. Auto-review may `approve` or `hold` only.
- Only the owner uses Approve or Reject on a held item.
- The public label stays “Registered with Mandav Panchang”. The site does not say identity-verified or professionally verified.

**What already exists**

`POST /api/moderation/decide` already accepts `hold` and stores `hold_note` and `held_at`. `GET /api/moderation/pending` already returns held items with `held: true` and the note. The same decide route can still `reject` as auto-review. Phase 6 closes that reject path for the bot. A hold without a note is possible today. Phase 6 requires a reason note.

**Admin Registrations view**

`/admin/registrations` is the owner’s manual review desk for held sign-ups. The planned layout:

1. **Held queue at the top.** A heading such as “Waiting for your review”, with a count. If the count is zero, the page says there are no held registrations. Held items do not sit only inside the full list.
2. **Each held card shows the reason first.** The hold note is a clear callout, labeled as the hold reason. The card also shows the name, pandit / Jyotish / temple, city, contact, submitted time, and held time.
3. **Owner buttons on that card.** Approve and Reject. Reject asks for confirmation, because it is destructive. Approve uses the existing approval path and queues the existing profile-approved email when the listing has an email address.
4. **The rest of the list stays available.** After the held queue, the page can still show pending items that are not held, then approved and rejected registrations, with the current edit and delete tools.
5. **Filters.** Held, pending, approved, rejected, and all. The default view for the owner is Held when any held registration exists.
6. **Dashboard count.** The admin home page shows how many registrations are held, with a link to `/admin/registrations`.
7. **Same pattern on the other queues.** `/admin/providers` lists held offerings, pictures, and pujas with the hold reason and owner Approve / Reject. `/admin/premium` does the same for held Premier requests. Those pages already print a short hold line. Phase 6 makes the held items easy to find, the same way as Registrations.

**Applicant wording**

A clean registration can keep the current “usually approved within minutes” message. A held registration stays hidden. The on-screen confirmation says the registration was received and stays private until it is approved. It does not say the profile is live, and it does not say the registration was rejected.

**Tests for this rule**

- Auto-review approve of a clean registration makes it public and queues the approval email.
- Auto-review hold with a reason leaves the registration pending and hidden, and `/admin/registrations` shows that reason in the held queue.
- Auto-review reject is refused.
- Owner Approve on a held registration publishes it.
- Owner Reject on a held registration keeps it off the directory.
- A hold with an empty note is refused.

### 7.3 Font licensing and hosting

The spec families are already in use: Cormorant Garamond, Source Sans 3, and Noto Sans Devanagari. Next.js downloads them at build time through `next/font/google` and serves them from the app.

Decide:

- Whether self-hosting the same open-license files is required, or the current Google-hosted files are acceptable.  
- Whether any additional display face is wanted. The recommendation is to add none.  
- Confirm that the licenses in use allow this commercial site. The three families are commonly published under the SIL Open Font License; the owner or counsel should confirm before a license file is committed.

### 7.4 Imagery

The spec allows licensed cultural imagery only where it adds value. The site today uses a logo, an Open Graph image, provider photos, and sample SVG portraits when a listing has no photo.

Decide:

- Whether home and section pages should gain photography, illustration, or neither.  
- Source: owner-owned photos, commissioned art, or a named licensed library.  
- Whether sample SVG portraits stay, and how they are labeled.  
- No stock photo of an unnamed person may be presented as a real pandit, jyotish, or temple.

### 7.5 Print and PDF

Today, Kundli, Cheena, and premium pages use browser print, with Devanagari depending on the fonts already loaded. There is no generated PDF download.

Options:

1. Keep browser print, and add a dedicated print stylesheet so Devanagari, page size, and the Cheena border survive.  
2. Add a server or client PDF library later. That is a new dependency and needs a Devanagari embedding check.  
3. Offer both: print now, PDF only after a proof page is accepted.

Matching and registration confirmations can use the same choice.

### 7.6 New dependencies

The current app is intentionally small. Recommendation: add no UI framework in Phase 1.

Possible later additions, each needing approval:

- Playwright, or another browser runner, for end-to-end and screenshot tests  
- A PDF library, only if option 7.5.2 is chosen  
- An MFA library, only if admin MFA is chosen  
- A maps change, only if Google Maps or Leaflet must be replaced

Leaflet and Google Maps are already loaded by the map components. They should stay unless maps themselves are redesigned.

### 7.7 Product choices that change visitor behavior

1. **Kundli “now” chart.** Keep a clearly labeled optional action, or remove automatic calculation entirely. The spec text says forms must not silently prefill today and must not show a chart for missing input.  
2. **Sample Cheena** on `/kundli` before calculation. Keep with a sample label, or show it only on About / help.  
3. **Legacy join URLs** `/jyotish/join` and `/pandits/join`. Keep, or redirect to the matching register page.  
4. **Bilingual nav labels** on English pages. Keep Nepali plus English, or show one language at a time.  
5. **Home calendar.** Confirm that the month grid moves fully to `/patro`.  
6. **Request a match** in directories. New feature: decide whether it creates an Ask, a Book, or a separate request.  
7. **Provider availability and appointment inbox.** New data, or labels that say the feature is not offered yet.  
8. **OTP lifetime.** Codes currently last 24 hours. A shorter lifetime is safer and changes the email wording.  
9. **Account utility.** Visitors have no account. The utility area can link Provider sign-in, Premium access, and Admin, or the owner can define a future visitor account.  
10. **Older admin queues** for `jyotish_profiles`, `pandit_profiles`, and `temples`. Keep visible until those rows are retired.

---

## 8. Calculation snapshot-test plan

Goal: prove that redesign work does not change Panchang, Kundli, Muhurta, Matching, festival, or Ekadashi outputs.

### 8.1 What is frozen

Snapshots store **structured results**, not HTML. A CSS or component change must not fail them. A change in tithi, lagna, score, or window time must fail them.

Proposed fixture file: `scripts/fixtures/calculation-snapshots.json`  
Proposed test: `scripts/calculation-snapshots.test.ts`  
Proposed generator, run only when the owner approves a real calculation change: `scripts/write-calculation-snapshots.ts`

Each record stores the input and a stable JSON result with sorted keys. Floating values that are already rounded in the public result stay at that same rounding. Raw longitudes, if stored, use a fixed number of decimals agreed in the fixture header.

### 8.2 Places and clocks

Use at least these places, because sunrise and time zone change the civil result:

- `etna-oh` (default, America/New_York)  
- `np-bagmati` or the catalog id used for Kathmandu (Asia/Kathmandu)  
- One southern-hemisphere or non-US city already in `PLACES`, if present  
- One place whose zone has daylight saving, on a spring-forward date and a fall-back date

Birth offsets must use the historical zone rules already implemented in `offsetForLocalBirth`, including a date before a known zone-rule change if the catalog city has one.

### 8.3 Cases

**Panchang and Patro day** (`panchangForDay`, `patroDayExtras`, sunrise grahas):

- A normal day, a sankranti day, an Ekadashi day, Purnima, Amavasya  
- A day with Panchak, a day with an eclipse if the existing eclipse tests already name one  
- The same civil date in Etna and Kathmandu

Store: BS date, tithi, nakshatra, yoga, karana, paksha, sunrise, sunset, ghadi/pala boundaries that the day panel shows, festival names, Panchak flag, eclipse flag.

**Month Patro:** one BS month and one AD month for Etna. Store each day’s tithi and festival badge. This catches a UI refactor that calls the engine with the wrong day boundary.

**Festivals and Ekadashi:** one BS year for Etna and one for Kathmandu. Store date, name, and the Ekadashi fields the page prints: classification, start, end, vedha, Parana date and window, ghadi, pala.

**Lagan and Sait:** one month for Bibaha and Bratabandha, plus Pasni, Chudakarma, and Griha Pravesh. Store date, start, end, and grade or condition text that the page shows. Repeat one month with personal birth details already used in `scripts/personal-sait.test.ts`, and once with no personal details.

**Kundli:** at least four births:

- The existing sample: 1994-04-14, 06:30, Bagmati  
- A birth near a lagna boundary, if an existing Cheena test already names one  
- A birth just after local midnight  
- A birth in Etna on a daylight-saving change date

Store: ayanamsa, lagna rashi and degree, graha rashis and houses, nakshatra and pada, dasha lord and balance, and the Cheena fields the scroll prints. Do not snapshot premium-stripped payloads as if they were the full chart; store the full server calculation, and keep a separate test that the public API still hides gated fields.

**Matching:** at least three pairs, including one from `scripts/jyotih-sara-matching.test.ts`. Store each koota score, total, verdict, and parihar flag.

**Rashifal inputs:** snapshot the computed graha houses and lucky color/number for one day and place. Do not snapshot the prose as a calculation lock if the owner still edits published text. Do snapshot the rule that generated versus edited source labels stay available.

**Invalid input:** Kundli and Matching APIs still return 400 for a missing date, a bad time, or an unknown place. The redesigned form must not call the API in that state.

### 8.4 How a phase uses the snapshots

1. Before Phase 1 UI work, generate snapshots from current `dev` and commit them.  
2. Run `npm test` on every later PR. Snapshot failure means the PR changed a calculation or an input default that feeds the calculation.  
3. If a failure is accidental, fix the UI or the caller. Do not regenerate snapshots to make the test pass.  
4. If the owner later approves a real calculation correction, regenerate in a dedicated PR that shows old versus new values.  
5. After Phases 3 and 4, also compare the visible day panel and chart for the fixture dates on the dev site, because a page can hide a field even when the engine output is unchanged.

### 8.5 Existing tests to keep

`npm test` already runs calculation and workflow tests, including muhurta, matching, festivals, Ekadashi, Panchak, eclipses, Patro day details, Cheena, directory distance, maps, moderation, registration mail, and dev deployment. Those tests stay. Snapshot tests add a broad lock. They do not replace the book-rule tests.

### 8.6 What snapshots do not prove

They do not prove layout, translation, contrast, or keyboard access. Those need the Phase 7 viewport and accessibility checks, plus owner review on the dev site. They also do not prove email delivery. Outbox tests stay separate.

---

## 9. Acceptance for Phase 0

Phase 0 is complete when:

- This document is on a branch and in a pull request into `dev`.  
- No feature code, calculation change, or production publish is included.  
- The owner has the architecture picture, the inconsistency list, the component plan, the file list, the phase plan, the PR estimates, the decision list, and the snapshot plan.  
- The registration review rule is recorded as decided: clean items auto-approve, suspicious items are held with a reason for the owner, and the bot never rejects.  
- Phase 1 does not start until the owner approves this assessment.

Later production publish remains governed by `docs/dev-workflow.md`: test on `https://bajgain-jotish-dev.apps.grok.bot`, then an explicit owner OK, then `main`.

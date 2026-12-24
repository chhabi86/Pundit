# BajgainJotish

Vedic astrology practice site for Chhabi Sharma. Visitors can ask a question, request an appointment, and read the daily rashifal in English or Nepali. The owner manages questions, appointments, written horoscopes, and rashifal from `/admin`.

## Local development

```bash
npm install
npm run dev
```

Local data is stored in `.pglite/`. The published app uses Postgres through `DATABASE_URL`.

Daily rashifal is generated from a built-in bank when a page is opened. No external AI key is required. An optional `OPENAI_API_KEY` is not used; the built-in generator is the default.

## Admin

Admin pages require a signed-in owner on a private or team publish. On a public publish, set `BAJGAIN_ADMIN_KEY` and enter that key on `/admin`.

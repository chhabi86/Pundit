# Dev and production workflow

Production is `main`, published as `bajgain-jotish` at https://bajgain-jotish.apps.grok.bot and https://mandavpanchang.com.

Dev is the long-lived `dev` branch, published as a separate app at https://bajgain-jotish-dev.apps.grok.bot. Dev has its own Postgres database. It must never use the production `DATABASE_URL`.

## Change flow

1. Open a feature branch and a pull request into `dev`, not `main`.
2. Merge that pull request to `dev`.
3. Publish the dev app from the `dev` branch.
4. The owner tests https://bajgain-jotish-dev.apps.grok.bot.
5. Only after the owner explicitly says OK, open a pull request from `dev` into `main`, merge it, and publish production.

Do not merge to `main` or publish production before that OK.

## Dev secrets

Dev does not use the production `BAJGAIN_ADMIN_KEY` or `MANDAV_WORKER_SECRET`.

- Admin key: `DEV_BAJGAIN_ADMIN_KEY`
- Worker secret: `DEV_MANDAV_WORKER_SECRET`

The owner can view or rotate those values in Apps > App Secrets (https://cursor.com/dashboard/apps/security/secrets). Do not paste them into chat or commit them.

## What dev turns off

- Every dev page shows a `DEV / TEST SITE` banner.
- Dev sends `noindex, nofollow`, and `robots.txt` disallows the whole site.
- The moderation webhook is not called from dev.
- Outgoing dev email in the Worker outbox is addressed only to `chhabisharma02@gmail.com`. The subject starts with the original recipient, for example `[DEV → andaniys@gmail.com]`.
- Chat sign-in still generates a random code. On dev only, the popup shows that code after it is requested, and only when the request is not on a production host and either `MANDAV_DEPLOYMENT` is `dev` or the app has `DEV_MANDAV_WORKER_SECRET` and no production `MANDAV_WORKER_SECRET`. If that is unclear, the code is not shown. Production never returns the code. The code still expires after 10 minutes, and the existing rate limits still apply.
- Dev does not load a Web Analytics beacon.
- `bajgain_place` and `bajgain_lang` stay the same cookie names.

## Sample data

On the dev host only, the app seeds a few approved test listings: a pandit and a Jyotish near Columbus and Etna, a temple near Columbus, and one virtual pandit. Production does not run that seed.

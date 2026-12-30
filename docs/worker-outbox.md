# Cloudflare Worker outbox protocol

The site never returns an access code or a provider sign-in code to the browser. The Worker sends those emails. Phone codes are not sent by the Worker. The owner sends them by hand from `/admin/premium`.

This file has no secret values.

## Secret

The app reads `MANDAV_WORKER_SECRET` from its environment. The Worker must send the same value.

The value can be rotated. Set a new value in Apps > App Secrets, then put that same value on the Worker. The app uses the value that is currently bound. A value you generate yourself works, as long as the app secret and the Worker secret are identical.

The generated Secrets card value is not required. If you cannot read that card, generate your own secret, save it as `MANDAV_WORKER_SECRET` in Apps > App Secrets (https://cursor.com/dashboard/apps/security/secrets), and configure the Worker with that value.

Do not put the secret in browser code, query strings, or this repository.

## Endpoints the Worker calls

Call the app origin, not a visitor browser:

- `GET https://bajgain-jotish.apps.grok.bot/api/premium/outbox`
- `POST https://bajgain-jotish.apps.grok.bot/api/premium/outbox`

`https://mandavpanchang.com` is the public site. The Worker may call the same paths on the origin it already proxies, as long as the request reaches this app with the secret headers below.

Outbox calls are server-to-server only. Never forward an outbox response to the visitor.

## Auth

Send the secret in one of these ways. Raw secret headers and HMAC are both accepted. Use one method, not both.

Raw secret, either header:

- `Authorization: Bearer <MANDAV_WORKER_SECRET>`
- `X-Mandav-Worker-Secret: <MANDAV_WORKER_SECRET>`

The raw value is the secret itself. It is not hashed.

HMAC:

- `X-Mandav-Timestamp`: Unix time in seconds
- `X-Mandav-Signature`: lowercase hex HMAC-SHA256, keyed with `MANDAV_WORKER_SECRET`

The signed string is:

```text
<timestamp>.<METHOD>.<path>.<rawBody>
```

- `METHOD` is `GET` or `POST`
- `path` is `/api/premium/outbox`
- `rawBody` is empty for `GET`
- `rawBody` is the exact POST body bytes, decoded as text, for `POST`

Example signed string for `GET`:

```text
1798630000.GET./api/premium/outbox.
```

The timestamp must be within 300 seconds of the app clock.

If the app has no secret, both endpoints return `503` with `{ "error": "Worker secret is not configured" }`. A wrong or missing secret returns `403` with `{ "error": "Forbidden" }`.

## Fetch pending email codes

`GET /api/premium/outbox`

No request body.

Success:

```json
{
  "ok": true,
  "deliveries": [
    {
      "id": "7fa9bf12-d263-43dd-9be9-663afc6f3e24",
      "to": "visitor@example.com",
      "from": "ask@mandavpanchang.com",
      "subject": "Your Mandav Panchang access code",
      "text": "Your access code is 123456. It is valid for 24 hours from when it was issued.",
      "code": "123456",
      "purpose": "access",
      "kind": "access-code"
    }
  ]
}
```

`purpose` is one of:

- `access`: one-time premium code
- `premier`: Premier sign-in code
- `provider`: provider sign-in code

`kind` is one of:

- `access-code`
- `premier-signin`
- `provider-signin`
- `registration-received`: confirmation after a provider registration or Premier access request
- `profile-approved`: sent when a provider registration is approved

Registration and approval emails have an empty `code`. Send `subject` and `text` as given. If the Worker sends only a whitelist of kinds, add `registration-received` and `profile-approved`.

The response includes at most 20 items, oldest first. An item stays in this list until the Worker marks it sent, the visitor uses the code, or the code expires. Codes expire 24 hours after they are issued.

Send each item with the Cloudflare `send_email` binding:

- from: `from` (`ask@mandavpanchang.com`)
- to: `to`
- subject: `subject`
- text: `text`

## Mark an item sent

`POST /api/premium/outbox`

```json
{ "ids": ["7fa9bf12-d263-43dd-9be9-663afc6f3e24"] }
```

Success:

```json
{ "ok": true, "delivered": 1 }
```

This clears the stored email copy and records the send time. The visitor can still enter the code until it expires or is used.

There is no failed-status endpoint. If `send_email` fails, do not POST that id. Leave the item in the outbox and try again on the next fetch. After expiry the item drops out of the list on its own.

## When to fetch

The app does not call the Worker. The Worker should fetch the outbox:

1. Right after it proxies a successful email code request and sees `channel: "email"`.
2. On a timer, about every 30 seconds, so a missed trigger still sends.

A slower poll, such as every 1 to 2 minutes, also works. The visitor is waiting for the email, so the immediate fetch after the request is the useful path.

## Item kinds

### Premium code

Browser or Worker-proxied request:

`POST /api/premium/request`

```json
{ "contact": "visitor@example.com", "purpose": "access", "lang": "en", "company_website": "" }
```

`purpose` may be `access` or `premier`. This request works only while premium gating is on.

Email success, with no code in the body:

```json
{
  "ok": true,
  "kind": "access-code",
  "id": "7fa9bf12-d263-43dd-9be9-663afc6f3e24",
  "channel": "email",
  "summary": {
    "name": "",
    "email": "visitor@example.com",
    "phone": "",
    "subject": "Access code",
    "question": "An email access code was requested.",
    "date": ""
  }
}
```

Premier email success uses `kind` `premier-signin`. After either response, fetch the outbox and send the matching `purpose`.

`POST /api/forms/access` is the same handler as `POST /api/premium/request`.

### Provider code

`POST /api/provider/request`

```json
{ "contact": "provider@example.com", "lang": "en", "company_website": "" }
```

This works whether premium gating is on or off. The contact must belong to an approved provider.

Email success:

```json
{
  "ok": true,
  "kind": "provider-signin",
  "id": "235818f7-a62b-44bb-b8c4-66b129feeaeb",
  "channel": "email",
  "summary": {
    "name": "Test Provider",
    "email": "provider@example.com",
    "phone": "",
    "subject": "Provider sign-in",
    "question": "A provider sign-in code was requested.",
    "date": ""
  }
}
```

The outbox item has `purpose` `provider`. Fetch the outbox and email that code to the provider. Do not email the code to the owner.

### Phone request for the owner

Phone requests are not outbox items. The code is not in the browser response and not in the owner email.

Kinds:

- `access-phone` from `POST /api/premium/request` with a phone number
- `premier-phone` from the same endpoint with `"purpose": "premier"`
- `provider-phone` from `POST /api/provider/request` with a phone number

Example:

```json
{
  "ok": true,
  "kind": "access-phone",
  "id": "82c1d15c-bbf5-4891-b93f-124b551096d8",
  "channel": "phone",
  "summary": {
    "name": "",
    "email": "",
    "phone": "+12145550199",
    "subject": "Phone access code",
    "question": "A visitor asked for a one-time code by phone +12145550199. Open /admin/premium and send the code by hand. The code is not in this email.",
    "date": ""
  }
}
```

Email the owner from `summary`, the same way as `/api/forms/*`. The owner reads the code in `/admin/premium` and sends it by hand.

### Order

`POST /api/forms/order` is not an outbox item.

```json
{
  "ok": true,
  "kind": "order",
  "id": "b48e8579-441b-4a8b-b9ef-12a8e7af5c6e",
  "summary": {
    "name": "Test Buyer",
    "email": "buyer@example.com",
    "phone": "",
    "subject": "Order: Puja samagri box",
    "question": "Please hold",
    "date": "",
    "provider": "Test Provider",
    "quantity": "1"
  }
}
```

Email the owner from `summary`, the same way as the other `/api/forms/*` responses. The order is also stored for `/admin/providers` and the provider dashboard.

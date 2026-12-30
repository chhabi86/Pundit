# Premium access codes and the Cloudflare Worker

The site never returns an access code to the browser. The Worker sends email codes. Phone codes are sent by hand from `/admin/premium`.

Secret name: `MANDAV_WORKER_SECRET`. Copy the value from the app Secrets card. Do not put it in browser code.

## Browser request

`POST /api/premium/request`

```json
{ "contact": "visitor@example.com", "purpose": "access", "lang": "en", "company_website": "" }
```

`purpose` is `access` or `premier`.

The browser response never includes the code:

```json
{
  "ok": true,
  "kind": "access-code",
  "id": "…",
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

Phone requests use `kind` `access-phone` or `premier-phone` and `channel` `phone`. Email the owner from `summary`, the same way as `/api/forms/*`. Do not put a code in that owner email.

## Send the visitor email

After a successful email request, call the outbox with the shared secret.

`GET https://bajgain-jotish.apps.grok.bot/api/premium/outbox`

Headers, either:

- `Authorization: Bearer <MANDAV_WORKER_SECRET>`
- or `X-Mandav-Worker-Secret: <MANDAV_WORKER_SECRET>`

HMAC is also accepted:

- `X-Mandav-Timestamp`: Unix seconds
- `X-Mandav-Signature`: hex HMAC-SHA256 of `<timestamp>.GET./api/premium/outbox.` using the secret

Response:

```json
{
  "ok": true,
  "deliveries": [
    {
      "id": "…",
      "to": "visitor@example.com",
      "from": "ask@mandavpanchang.com",
      "subject": "Your Mandav Panchang access code",
      "text": "Your access code is 123456. It is valid for 24 hours from when it was issued.",
      "code": "123456",
      "purpose": "access"
    }
  ]
}
```

Send each message with the Cloudflare `send_email` binding, from `from` to `to`. Then acknowledge:

`POST /api/premium/outbox`

```json
{ "ids": ["…"] }
```

Use the same secret headers. For HMAC, the signed body is the raw JSON string.

The Worker must strip nothing from the browser request path except by never forwarding outbox responses to the visitor. Outbox calls are server-to-server only.

If the secret is missing, the outbox returns `503`. Codes stay in `/admin/premium` until they expire.

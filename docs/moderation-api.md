# Machine moderation API

The owner's assistant uses this API to review provider content. It reuses `MANDAV_WORKER_SECRET`. No new secret is added.

This file has no secret values.

## Auth

Send the existing worker secret as a bearer token:

```http
Authorization: Bearer <MANDAV_WORKER_SECRET>
```

The app compares the token with a constant-time check. A missing or wrong bearer returns `401` with `{ "error": "Unauthorized" }`. The secret is not logged.

Pending pictures are private. Download them from the `url` in the pending list and send the same bearer header.

## Pending items

`GET https://bajgain-jotish.apps.grok.bot/api/moderation/pending`

Success:

```json
{
  "ok": true,
  "premium_requests": [],
  "registrations": [],
  "provider_offerings": [],
  "provider_images": [],
  "temple_pujas": []
}
```

Only items with `status` `pending` are returned. A held item stays in this list with `held: true` and the hold `note`.

### premium_requests

`type` is `premium_request`. These are Premier access requests from `POST /api/premium/request` when the contact is not already a Premier user.

```json
{
  "id": "…",
  "type": "premium_request",
  "name": "Sita Sharma",
  "email": "sita@example.com",
  "phone": "",
  "contact": "sita@example.com",
  "reason": "I need the detailed kundli for a family reading.",
  "note": "I need the detailed kundli for a family reading.",
  "status": "pending",
  "created_at": "2026-12-30 12:00:00+00",
  "held": false,
  "hold_note": "",
  "held_at": null,
  "decided_by": null
}
```

A phone request fills `phone` and leaves `email` empty.

### registrations

`type` is `pandit`, `jyotish`, or `temple`.

```json
{
  "id": "…",
  "type": "pandit",
  "kind": "practitioner",
  "roles": "pandit",
  "status": "pending",
  "name": "Hari Pandit",
  "bio": "Performs household rituals.",
  "description": "Performs household rituals.",
  "services": "kundli",
  "services_other": null,
  "rituals": "bratabandha,bibaha",
  "rituals_other": null,
  "location": "Etna, Ohio, United States",
  "city": "Etna",
  "region": "Ohio",
  "country": "United States",
  "address": "112 Princess St",
  "phone": "+16145550100",
  "email": "pandit@example.com",
  "whatsapp": null,
  "website": null,
  "photo_url": null,
  "languages": "Nepali, English",
  "fee_range": null,
  "offers_online": true,
  "show_phone": false,
  "show_email": false,
  "show_whatsapp": false,
  "created_at": "2026-12-30 12:00:00+00",
  "held": false,
  "note": "",
  "held_at": null,
  "decided_by": null
}
```

### provider_offerings

```json
{
  "id": "…",
  "type": "provider_offering",
  "listing_id": "…",
  "provider_name": "Hari Pandit",
  "kind": "service",
  "title": "Satyanarayan puja",
  "description": "At the family's home.",
  "price": "151",
  "currency": "USD",
  "delivery_time": "2 days",
  "samagri": { "brings_samagri": true, "price": "25", "currency": "USD" },
  "status": "pending",
  "created_at": "2026-12-30 12:00:00+00",
  "held": false,
  "note": "",
  "held_at": null,
  "decided_by": null
}
```

### provider_images

```json
{
  "id": "…",
  "type": "provider_image",
  "listing_id": "…",
  "provider_name": "Hari Pandit",
  "belongs_to": { "kind": "provider_offering", "id": "…", "title": "Satyanarayan puja" },
  "mime": "image/jpeg",
  "url": "https://bajgain-jotish.apps.grok.bot/api/provider/images/…",
  "status": "pending",
  "created_at": "2026-12-30 12:00:00+00",
  "held": true,
  "note": "Picture is too dark to review.",
  "held_at": "2026-12-30 13:00:00+00",
  "decided_by": "auto-review"
}
```

### temple_pujas

```json
{
  "id": "…",
  "type": "temple_puja",
  "listing_id": "…",
  "temple_name": "Example Temple",
  "name": "Satyanarayan Puja",
  "cost": "51",
  "currency": "USD",
  "duration": "2 hours",
  "description": "Includes prasad.",
  "notes": "Includes prasad.",
  "status": "pending",
  "created_at": "2026-12-30 12:00:00+00",
  "held": false,
  "note": "",
  "held_at": null,
  "decided_by": null
}
```

## Decide

`POST https://bajgain-jotish.apps.grok.bot/api/moderation/decide`

```json
{
  "type": "provider_offering",
  "id": "…",
  "decision": "hold",
  "note": "Price is missing."
}
```

`type` is one of:

- `registration`
- `provider_offering`
- `provider_image`
- `temple_puja`
- `premium_request`

`decision` is `approve`, `reject`, or `hold`. `note` is optional.

Approve and reject do the same thing as the buttons on `/admin/providers` and `/admin/registrations`. Approving an offering also approves that offering's pending pictures. Hold leaves the item pending, stores the note, and sets `held_at`.

Approving a registration also queues a `profile-approved` email when the listing has an email address.

Approving a `premium_request` adds the contact as a Premier user, the same way as Add Premier on `/admin/premium`, and issues a Premier sign-in code. An email code waits in the existing outbox for the Worker. A phone code appears in the admin phone-request list so the owner can send it by hand. Reject and hold store the note. `/admin/premium` shows held and rejected Premier requests with that note.

The response returns the updated item:

```json
{
  "ok": true,
  "item": {
    "id": "…",
    "type": "provider_offering",
    "status": "pending",
    "held": true,
    "note": "Price is missing.",
    "decided_by": "auto-review"
  }
}
```

Unknown ids return `404`. A bad body returns `400`.

The admin pages show `Held by auto-review: <note>` on held items, and a small line saying whether the owner or auto-review decided the item.

## Review ping

When a new item enters the moderation queue, the server posts a ping. This covers a provider sign-up, an offering, an image, a temple puja, and a `premium_request`. The ping is sent once per item. It does not delay or fail the visitor's submission.

The default URL is `https://api2.cursor.sh/automations/webhook/2c709354-e841-518b-a832-96831389ed30`. Set `MODERATION_WEBHOOK_URL` to override it.

```json
{
  "event": "moderation.pending",
  "type": "provider_image",
  "id": "…",
  "created_at": "2026-12-30T14:00:00.000Z"
}
```

`type` is `registration`, `provider_offering`, `provider_image`, `temple_puja`, or `premium_request`. The body has no name, email, phone, or other personal details.

The request uses `Content-Type: application/json` and:

```http
X-Mandav-Signature: t=<unix seconds>,v1=<hex HMAC-SHA256>
```

`v1` is HMAC-SHA256 of `<t>.<raw JSON body>`, keyed with `MANDAV_WORKER_SECRET`. The server waits up to 3 seconds, retries once, and logs only the HTTP status code. After a ping, call `GET /api/moderation/pending` for the full item.

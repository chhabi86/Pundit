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
  "registrations": [],
  "provider_offerings": [],
  "provider_images": [],
  "temple_pujas": []
}
```

Only items with `status` `pending` are returned. A held item stays in this list with `held: true` and the hold `note`.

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

`decision` is `approve`, `reject`, or `hold`. `note` is optional.

Approve and reject do the same thing as the buttons on `/admin/providers` and `/admin/registrations`. Approving an offering also approves that offering's pending pictures. Hold leaves the item pending, stores the note, and sets `held_at`.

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

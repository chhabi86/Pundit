import { timingSafeEqual } from "node:crypto";
import { sql } from "@/lib/db";
import { workerSecret } from "@/lib/premium";

export const MODERATION_ORIGIN = "https://bajgain-jotish.apps.grok.bot";

export const MODERATION_TYPES = ["registration", "provider_offering", "provider_image", "temple_puja", "premium_request", "content_report"] as const;
export type ModerationType = (typeof MODERATION_TYPES)[number];
export type ModerationDecision = "approve" | "reject" | "hold";
export type DecidedBy = "owner" | "auto-review";

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function moderationAuthorized(request: Request): Promise<boolean> {
  const secret = await workerSecret();
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  const bearer = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
  return Boolean(bearer) && safeEqual(bearer, secret);
}

function registrationType(kind: string, roles: string): "pandit" | "jyotish" | "temple" {
  if (kind === "temple") return "temple";
  if (roles.split(",").includes("jyotish") && !roles.split(",").includes("pandit")) return "jyotish";
  return "pandit";
}

function heldFields(row: { hold_note: string; held_at: string | null; decided_by: string }) {
  return {
    held: Boolean(row.held_at),
    note: row.held_at ? row.hold_note : "",
    held_at: row.held_at,
    decided_by: row.decided_by || null,
  };
}

export async function listPendingModeration() {
  const registrations = await sql<{
    id: string;
    kind: string;
    roles: string;
    status: string;
    full_name: string;
    bio: string;
    rituals: string;
    rituals_other: string | null;
    services: string;
    services_other: string | null;
    country: string;
    region: string;
    city: string;
    address: string;
    phone: string | null;
    email: string | null;
    whatsapp: string | null;
    website: string | null;
    photo_url: string | null;
    languages: string;
    fee_range: string | null;
    offers_online: boolean;
    show_phone: boolean;
    show_email: boolean;
    show_whatsapp: boolean;
    created_at: string;
    hold_note: string;
    held_at: string | null;
    decided_by: string;
  }>(
    `select id, kind, roles, status, full_name, bio, rituals, rituals_other, services, services_other,
            country, region, city, address, phone, email, whatsapp, website, photo_url, languages, fee_range, offers_online,
            show_phone, show_email, show_whatsapp, created_at::text as created_at,
            hold_note, held_at::text as held_at, decided_by
     from directory_listings
     where status = 'pending'
     order by created_at asc`,
  );

  const offerings = await sql<{
    id: string;
    listing_id: string;
    provider_name: string;
    kind: string;
    title: string;
    description: string;
    price_amount: string;
    currency: string;
    delivery_time: string;
    brings_samagri: boolean;
    samagri_price: string;
    samagri_currency: string;
    status: string;
    created_at: string;
    hold_note: string;
    held_at: string | null;
    decided_by: string;
  }>(
    `select o.id, o.listing_id, l.full_name as provider_name, o.kind, o.title, o.description,
            o.price_amount, o.currency, o.delivery_time, l.brings_samagri, l.samagri_price, l.samagri_currency,
            o.status, o.created_at::text as created_at, o.hold_note, o.held_at::text as held_at, o.decided_by
     from provider_offerings o
     join directory_listings l on l.id = o.listing_id
     where o.status = 'pending'
     order by o.created_at asc`,
  );

  const images = await sql<{
    id: string;
    listing_id: string;
    offering_id: string | null;
    provider_name: string;
    offering_title: string | null;
    mime: string;
    status: string;
    created_at: string;
    hold_note: string;
    held_at: string | null;
    decided_by: string;
  }>(
    `select i.id, i.listing_id, i.offering_id, l.full_name as provider_name, o.title as offering_title,
            i.mime, i.status, i.created_at::text as created_at, i.hold_note, i.held_at::text as held_at, i.decided_by
     from provider_images i
     join directory_listings l on l.id = i.listing_id
     left join provider_offerings o on o.id = i.offering_id
     where i.status = 'pending'
     order by i.created_at asc`,
  );

  const pujas = await sql<{
    id: string;
    listing_id: string;
    temple_name: string;
    name: string;
    cost: string;
    currency: string;
    duration: string;
    notes: string;
    status: string;
    created_at: string;
    hold_note: string;
    held_at: string | null;
    decided_by: string;
  }>(
    `select p.id, p.listing_id, l.full_name as temple_name, p.name, p.cost, p.currency, p.duration, p.notes,
            p.status, p.created_at::text as created_at, p.hold_note, p.held_at::text as held_at, p.decided_by
     from temple_pujas p
     join directory_listings l on l.id = p.listing_id
     where p.status = 'pending'
     order by p.created_at asc`,
  );

  const premiumRequests = await sql<{
    id: string;
    name: string;
    contact: string;
    contact_kind: string;
    note: string;
    status: string;
    created_at: string;
    hold_note: string;
    held_at: string | null;
    decided_by: string;
  }>(
    `select id, name, contact, contact_kind, note, status, created_at::text as created_at,
            hold_note, held_at::text as held_at, decided_by
     from premium_access_requests
     where status = 'pending'
     order by created_at asc`,
  );

  const contentReports = await sql<{
    id: string;
    target_type: string;
    target_id: string;
    listing_id: string | null;
    reason: string;
    note: string;
    excerpt: string;
    status: string;
    created_at: string;
    hold_note: string;
    held_at: string | null;
    decided_by: string;
  }>(
    `select id, target_type, target_id, listing_id, reason, note, excerpt, status, created_at::text as created_at,
            hold_note, held_at::text as held_at, decided_by
     from content_reports
     where status = 'pending'
     order by created_at asc`,
  ).catch(() => []);

  return {
    content_reports: contentReports.map((row) => ({
      id: row.id,
      type: "content_report" as const,
      target_type: row.target_type,
      target_id: row.target_id,
      listing_id: row.listing_id,
      reason: row.reason,
      report_note: row.note,
      excerpt: row.excerpt,
      status: row.status,
      created_at: row.created_at,
      ...heldFields(row),
    })),
    premium_requests: premiumRequests.map((row) => ({
      id: row.id,
      type: "premium_request" as const,
      name: row.name,
      email: row.contact_kind === "email" ? row.contact : "",
      phone: row.contact_kind === "phone" ? row.contact : "",
      contact: row.contact,
      reason: row.note,
      note: row.held_at ? row.hold_note : row.note,
      status: row.status,
      created_at: row.created_at,
      held: Boolean(row.held_at),
      hold_note: row.held_at ? row.hold_note : "",
      held_at: row.held_at,
      decided_by: row.decided_by || null,
    })),
    registrations: registrations.map((row) => ({
      id: row.id,
      type: registrationType(row.kind, row.roles),
      kind: row.kind,
      roles: row.roles,
      status: row.status,
      name: row.full_name,
      bio: row.bio,
      description: row.bio,
      services: row.services,
      services_other: row.services_other,
      rituals: row.rituals,
      rituals_other: row.rituals_other,
      location: [row.city, row.region, row.country].filter(Boolean).join(", "),
      city: row.city,
      region: row.region,
      country: row.country,
      address: row.address,
      phone: row.phone,
      email: row.email,
      whatsapp: row.whatsapp,
      website: row.website,
      photo_url: row.photo_url,
      languages: row.languages,
      fee_range: row.fee_range,
      offers_online: Boolean(row.offers_online),
      show_phone: row.show_phone,
      show_email: row.show_email,
      show_whatsapp: row.show_whatsapp,
      created_at: row.created_at,
      ...heldFields(row),
    })),
    provider_offerings: offerings.map((row) => ({
      id: row.id,
      type: "provider_offering" as const,
      listing_id: row.listing_id,
      provider_name: row.provider_name,
      kind: row.kind,
      title: row.title,
      description: row.description,
      price: row.price_amount,
      currency: row.currency,
      delivery_time: row.delivery_time,
      samagri: {
        brings_samagri: row.brings_samagri,
        price: row.samagri_price,
        currency: row.samagri_currency,
      },
      status: row.status,
      created_at: row.created_at,
      ...heldFields(row),
    })),
    provider_images: images.map((row) => ({
      id: row.id,
      type: "provider_image" as const,
      listing_id: row.listing_id,
      provider_name: row.provider_name,
      belongs_to: row.offering_id
        ? { kind: "provider_offering", id: row.offering_id, title: row.offering_title }
        : { kind: "registration", id: row.listing_id, title: row.provider_name },
      mime: row.mime,
      url: `${MODERATION_ORIGIN}/api/provider/images/${row.id}`,
      status: row.status,
      created_at: row.created_at,
      ...heldFields(row),
    })),
    temple_pujas: pujas.map((row) => ({
      id: row.id,
      type: "temple_puja" as const,
      listing_id: row.listing_id,
      temple_name: row.temple_name,
      name: row.name,
      cost: row.cost,
      currency: row.currency,
      duration: row.duration,
      description: row.notes,
      notes: row.notes,
      status: row.status,
      created_at: row.created_at,
      ...heldFields(row),
    })),
  };
}

const TABLES: Record<Exclude<ModerationType, "premium_request" | "content_report">, string> = {
  registration: "directory_listings",
  provider_offering: "provider_offerings",
  provider_image: "provider_images",
  temple_puja: "temple_pujas",
};

export async function decideModeration(input: {
  type: ModerationType;
  id: string;
  decision: ModerationDecision;
  note: string;
  decidedBy: DecidedBy;
}) {
  if (input.type === "premium_request") return decidePremiumRequest(input);
  if (input.type === "content_report") return decideContentReport(input);

  const table = TABLES[input.type as Exclude<ModerationType, "premium_request" | "content_report">];
  const existing = await sql<{ id: string; status: string }>(`select id, status from ${table} where id = $1`, [input.id]);
  if (!existing[0]) return null;

  if (input.decision === "hold") {
    await sql(
      `update ${table}
       set hold_note = $2, held_at = now(), decided_by = $3, decided_at = now()
       where id = $1 and status = 'pending'`,
      [input.id, input.note, input.decidedBy],
    );
  } else {
    const status = input.decision === "approve" ? "approved" : "rejected";
    const stamp = table === "provider_images" ? "" : ", updated_at = now()";
    await sql(
      `update ${table}
       set status = $2, hold_note = '', held_at = null, decided_by = $3, decided_at = now()${stamp}
       where id = $1`,
      [input.id, status, input.decidedBy],
    );
    if (input.type === "registration" && status === "approved" && existing[0].status !== "approved") {
      const { queueProfileApproved } = await import("@/lib/registration-mail");
      await queueProfileApproved(input.id);
    }
    if (input.type === "provider_offering" && status === "approved") {
      await sql("update provider_images set status = 'approved', decided_by = $2, decided_at = now() where offering_id = $1 and status = 'pending'", [
        input.id,
        input.decidedBy,
      ]);
    }
    if (input.type === "provider_image" && status === "approved") {
      const image = await sql<{ listing_id: string; offering_id: string | null }>(
        "select listing_id, offering_id from provider_images where id = $1",
        [input.id],
      );
      if (image[0] && !image[0].offering_id) {
        await sql("update directory_listings set photo_url = $2, updated_at = now() where id = $1", [
          image[0].listing_id,
          `/api/provider/images/${input.id}`,
        ]);
      }
    }
  }

  return readModerationItem(input.type, input.id);
}

async function decideContentReport(input: {
  id: string;
  decision: ModerationDecision;
  note: string;
  decidedBy: DecidedBy;
}) {
  const rows = await sql<{ id: string; target_type: string; target_id: string; status: string }>(
    "select id, target_type, target_id, status from content_reports where id = $1",
    [input.id],
  );
  const row = rows[0];
  if (!row) return null;
  if (input.decision === "hold") {
    await sql(
      `update content_reports set hold_note = $2, held_at = now(), decided_by = $3, decided_at = now() where id = $1 and status = 'pending'`,
      [input.id, input.note, input.decidedBy],
    );
  } else {
    const status = input.decision === "approve" ? "approved" : "rejected";
    await sql(
      `update content_reports set status = $2, hold_note = '', held_at = null, decided_by = $3, decided_at = now() where id = $1`,
      [input.id, status, input.decidedBy],
    );
    if (status === "rejected") {
      if (row.target_type === "listing") {
        await sql("update directory_listings set status = 'rejected', consent_public = false, updated_at = now() where id = $1", [row.target_id]);
      } else if (row.target_type === "offering") {
        await sql("update provider_offerings set status = 'rejected', updated_at = now() where id = $1", [row.target_id]);
      } else if (row.target_type === "image") {
        await sql("update provider_images set status = 'rejected' where id = $1", [row.target_id]);
      } else if (row.target_type === "puja") {
        await sql("update temple_pujas set status = 'rejected', updated_at = now() where id = $1", [row.target_id]);
      }
    }
  }
  return readModerationItem("content_report", input.id);
}

async function decidePremiumRequest(input: {
  id: string;
  decision: ModerationDecision;
  note: string;
  decidedBy: DecidedBy;
}) {
  const rows = await sql<{
    id: string;
    name: string;
    contact: string;
    contact_kind: "email" | "phone";
    note: string;
    status: string;
  }>("select id, name, contact, contact_kind, note, status from premium_access_requests where id = $1", [input.id]);
  const row = rows[0];
  if (!row) return null;

  if (input.decision === "hold") {
    await sql(
      `update premium_access_requests
       set hold_note = $2, held_at = now(), decided_by = $3, decided_at = now()
       where id = $1 and status = 'pending'`,
      [input.id, input.note, input.decidedBy],
    );
  } else if (input.decision === "reject") {
    await sql(
      `update premium_access_requests
       set status = 'rejected', hold_note = $2, held_at = null, decided_by = $3, decided_at = now()
       where id = $1`,
      [input.id, input.note, input.decidedBy],
    );
  } else {
    const { randomUUID } = await import("node:crypto");
    const { issuePremiumCode } = await import("@/lib/premium");
    await sql(
      `insert into premier_users (id, contact, contact_kind, note)
       values ($1, $2, $3, $4)
       on conflict (contact) do update set note = excluded.note`,
      [randomUUID(), row.contact, row.contact_kind, row.note || input.note],
    );
    const issued = await issuePremiumCode({ contact: row.contact, kind: row.contact_kind, purpose: "premier" });
    await sql(
      `update premium_access_requests
       set status = 'approved', hold_note = '', held_at = null, decided_by = $2, decided_at = now(), code_id = $3
       where id = $1`,
      [input.id, input.decidedBy, issued.id],
    );
  }

  return readModerationItem("premium_request", input.id);
}

export async function readModerationItem(type: ModerationType, id: string) {
  const pending = await listPendingModeration();
  const groups = {
    registration: pending.registrations,
    provider_offering: pending.provider_offerings,
    provider_image: pending.provider_images,
    temple_puja: pending.temple_pujas,
    premium_request: pending.premium_requests,
    content_report: pending.content_reports,
  };
  const open = groups[type].find((item) => item.id === id);
  if (open) return open;

  if (type === "content_report") {
    const rows = await sql<{ id: string; status: string; reason: string; hold_note: string; held_at: string | null; decided_by: string }>(
      `select id, status, reason, hold_note, held_at::text as held_at, decided_by from content_reports where id = $1`,
      [id],
    );
    const row = rows[0];
    return row ? { id: row.id, type, status: row.status, reason: row.reason, ...heldFields(row) } : null;
  }
  if (type === "premium_request") {
    const rows = await sql<{
      id: string;
      name: string;
      contact: string;
      contact_kind: string;
      note: string;
      status: string;
      created_at: string;
      hold_note: string;
      held_at: string | null;
      decided_by: string;
      code_id: string | null;
    }>(
      `select id, name, contact, contact_kind, note, status, created_at::text as created_at,
              hold_note, held_at::text as held_at, decided_by, code_id
       from premium_access_requests where id = $1`,
      [id],
    );
    const row = rows[0];
    return row
      ? {
          id: row.id,
          type: "premium_request",
          name: row.name,
          email: row.contact_kind === "email" ? row.contact : "",
          phone: row.contact_kind === "phone" ? row.contact : "",
          reason: row.note,
          status: row.status,
          created_at: row.created_at,
          code_id: row.code_id,
          held: Boolean(row.held_at),
          note: row.held_at ? row.hold_note : row.note,
          held_at: row.held_at,
          decided_by: row.decided_by || null,
        }
      : null;
  }
  if (type === "registration") {
    const rows = await sql<{ id: string; kind: string; roles: string; status: string; full_name: string; hold_note: string; held_at: string | null; decided_by: string }>(
      `select id, kind, roles, status, full_name, hold_note, held_at::text as held_at, decided_by from directory_listings where id = $1`,
      [id],
    );
    const row = rows[0];
    return row
      ? { id: row.id, type: registrationType(row.kind, row.roles), status: row.status, name: row.full_name, ...heldFields(row) }
      : null;
  }
  if (type === "provider_offering") {
    const rows = await sql<{ id: string; status: string; title: string; hold_note: string; held_at: string | null; decided_by: string }>(
      `select id, status, title, hold_note, held_at::text as held_at, decided_by from provider_offerings where id = $1`,
      [id],
    );
    const row = rows[0];
    return row ? { id: row.id, type, status: row.status, title: row.title, ...heldFields(row) } : null;
  }
  if (type === "provider_image") {
    const rows = await sql<{ id: string; status: string; hold_note: string; held_at: string | null; decided_by: string }>(
      `select id, status, hold_note, held_at::text as held_at, decided_by from provider_images where id = $1`,
      [id],
    );
    const row = rows[0];
    return row ? { id: row.id, type, status: row.status, url: `${MODERATION_ORIGIN}/api/provider/images/${row.id}`, ...heldFields(row) } : null;
  }
  const rows = await sql<{ id: string; status: string; name: string; hold_note: string; held_at: string | null; decided_by: string }>(
    `select id, status, name, hold_note, held_at::text as held_at, decided_by from temple_pujas where id = $1`,
    [id],
  );
  const row = rows[0];
  return row ? { id: row.id, type, status: row.status, name: row.name, ...heldFields(row) } : null;
}

export async function markOwnerDecision(type: ModerationType, id: string, status: "approved" | "rejected") {
  await decideModeration({
    type,
    id,
    decision: status === "approved" ? "approve" : "reject",
    note: "",
    decidedBy: "owner",
  });
}

import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import test from "node:test";
import { POST as saveProfile } from "../src/app/api/provider/profile/route";
import { DELETE as deleteOffering, POST as saveOffering } from "../src/app/api/provider/offerings/route";
import { sql } from "../src/lib/db";
import { hashToken } from "../src/lib/premium";
import { ownerCopy } from "../src/lib/owner-copy";
import { ownsListing, publicListingPath } from "../src/lib/provider";

async function insertListing(id: string, email: string, name: string) {
  await sql(
    `insert into directory_listings (
      id, kind, roles, status, full_name, languages, bio, email, country, region, city, address, rituals, consent_public
    ) values ($1, 'practitioner', 'pandit', 'approved', $2, 'Nepali', 'Household rituals.', $3, 'United States', 'Ohio', 'Etna', '1 Test Street', 'bratabandha', true)`,
    [id, name, email],
  );
}

async function sessionCookie(contact: string) {
  const token = randomBytes(32).toString("hex");
  await sql(
    `insert into premium_sessions (id, token_hash, contact, kind, issued_at, expires_at)
     values ($1, $2, $3, 'provider', now(), now() + interval '1 day')`,
    [randomUUID(), hashToken(token), contact],
  );
  return `bajgain_provider=${token}`;
}

test("owner labels are translated", () => {
  assert.equal(ownerCopy("en").editPage, "Edit my page");
  assert.equal(ownerCopy("ne").editPage, "मेरो पृष्ठ सम्पादन गर्नुहोस्");
  assert.equal(ownerCopy("hi").editPage, "मेरा पृष्ठ संपादित करें");
  assert.equal(ownerCopy("en").liveSoon, "Live in about a minute");
  assert.equal(publicListingPath({ id: "abc", kind: "practitioner", roles: "pandit" }), "/pandits/abc");
});

test("a signed-in provider can edit only their own page", async () => {
  const ownerId = randomUUID();
  const otherId = randomUUID();
  await insertListing(ownerId, "owner-edit@example.com", "Owner Pandit");
  await insertListing(otherId, "other-edit@example.com", "Other Pandit");
  const cookie = await sessionCookie("owner-edit@example.com");

  const anonymous = await saveProfile(
    new Request("http://localhost/api/provider/profile", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ listing_id: ownerId, bio: "Hacked." }),
    }),
  );
  assert.equal(anonymous.status, 401);

  const stolen = await saveProfile(
    new Request("http://localhost/api/provider/profile", {
      method: "POST",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify({ listing_id: otherId, bio: "Hacked.", full_name: "Hacked" }),
    }),
  );
  assert.equal(stolen.status, 403);
  const other = await sql<{ full_name: string; bio: string }>("select full_name, bio from directory_listings where id = $1", [otherId]);
  assert.equal(other[0]?.full_name, "Other Pandit");

  const saved = await saveProfile(
    new Request("http://localhost/api/provider/profile", {
      method: "POST",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify({ listing_id: ownerId, full_name: "Owner Pandit Updated", bio: "Updated about text.", languages: "Nepali, English" }),
    }),
  );
  assert.equal(saved.status, 200);
  const owner = await sql<{ full_name: string; bio: string }>("select full_name, bio from directory_listings where id = $1", [ownerId]);
  assert.equal(owner[0]?.full_name, "Owner Pandit Updated");
  assert.equal(owner[0]?.bio, "Updated about text.");

  const created = await saveOffering(
    new Request("http://localhost/api/provider/offerings", {
      method: "POST",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify({
        listing_id: ownerId,
        title: "Rudraksha mala",
        price_amount: "25",
        delivery_time: "3 days",
        kind: "product",
      }),
    }),
  );
  assert.equal(created.status, 200);
  const offering = (await created.json()) as { id: string };
  const stolenDelete = await deleteOffering(
    new Request("http://localhost/api/provider/offerings", {
      method: "DELETE",
      headers: { "content-type": "application/json", cookie: await sessionCookie("other-edit@example.com") },
      body: JSON.stringify({ id: offering.id, listing_id: ownerId }),
    }),
  );
  assert.equal(stolenDelete.status, 403);
  const stillThere = await sql<{ id: string }>("select id from provider_offerings where id = $1", [offering.id]);
  assert.equal(stillThere.length, 1);

  assert.equal(ownsListing({ listing: { id: ownerId } as never, contact: "owner-edit@example.com" }, ownerId), true);
  assert.equal(ownsListing({ listing: { id: ownerId } as never, contact: "owner-edit@example.com" }, otherId), false);
});

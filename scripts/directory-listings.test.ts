import assert from "node:assert/strict";
import test from "node:test";
import { parseListing, placeRank, publicListing, sortListings, type DirectoryListing } from "../src/lib/directory-listings";
import { placeById } from "../src/lib/places";

const base = {
  full_name: "Test Pandit",
  bio: "Performs household rituals.",
  languages: "Nepali",
  phone: "+1 214-828-7716",
  email: "pandit@example.com",
  country: "United States",
  city: "Etna",
  address: "1 Test Street",
  role_pandit: true,
  rituals: ["bratabandha"],
  consent_public: true,
  show_phone: false,
  show_email: true,
};

test("a pandit registration needs a ritual, consent, and a valid contact", () => {
  assert.equal(parseListing({ ...base, rituals: [] }, "practitioner").error, "required");
  assert.equal(parseListing({ ...base, consent_public: false }, "practitioner").error, "required");
  assert.equal(parseListing({ ...base, email: "not-an-email" }, "practitioner").error, "email");
  const parsed = parseListing(base, "practitioner");
  assert.equal(parsed.error, null);
  assert.equal(parsed.value?.roles, "pandit");
  assert.equal(parsed.value?.offers_online, false);
  assert.equal(parseListing({ ...base, offers_online: true }, "practitioner").value?.offers_online, true);
});

test("public listings hide phone and email unless the registrant allowed them", () => {
  const row = {
    ...(parseListing(base, "practitioner").value as object),
    id: "1",
    status: "approved",
  } as DirectoryListing;
  const visible = publicListing(row);
  assert.equal(visible.phone, null);
  assert.equal(visible.email, "pandit@example.com");
  assert.equal("birth_date" in visible, false);
  assert.equal("age" in visible, false);
});

test("registered profiles still rank the selected place ahead of the rest of the country", () => {
  const place = placeById("etna-oh");
  const rows = [
    { full_name: "Country", place_id: "us-ca", country: "United States", city: "California" },
    { full_name: "Local", place_id: "etna-oh", country: "United States", city: "Ohio" },
  ];
  assert.equal(placeRank(rows[1], place), 0);
  assert.deepEqual(sortListings(rows, place).map((row) => row.full_name), ["Local", "Country"]);
});

import assert from "node:assert/strict";
import test from "node:test";

test("premier access requests and provider sign-in requests stop after repeated attempts for one address", async () => {
  process.env.DATABASE_URL = "";
  Object.assign(process.env, { NODE_ENV: "production" });
  const { sql } = await import("../src/lib/db");
  const { POST: premiumRequest } = await import("../src/app/api/premium/request/route");
  const { POST: providerRequest } = await import("../src/app/api/provider/request/route");
  await sql("update app_settings set premium_gating = true where id = 1");

  const premierEmail = `premier-limit-${Date.now()}@example.invalid`;
  const premier = (ip: string) => premiumRequest(new Request("http://localhost/api/premium/request", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify({ contact: premierEmail, purpose: "premier", lang: "en", company_website: "" }),
  }));
  const premierStatus = async (ip: string) => {
    try {
      return (await premier(ip)).status;
    } catch (error) {
      if (error instanceof Error && error.message.includes("after")) return 200;
      throw error;
    }
  };
  for (let i = 0; i < 3; i += 1) {
    assert.equal(await premierStatus(`198.51.100.${30 + i}`), 200);
  }
  assert.equal(await premierStatus("198.51.100.40"), 429);

  const providerEmail = `provider-limit-${Date.now()}@example.invalid`;
  await sql(
    `insert into directory_listings (id, kind, roles, status, full_name, languages, bio, email, country)
     values ($1, 'practitioner', 'jyotish', 'approved', 'Limit Provider', 'en', '', $2, 'US')`,
    [`provider-limit-${Date.now()}`, providerEmail],
  );
  const provider = (ip: string) => providerRequest(new Request("http://localhost/api/provider/request", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify({ contact: providerEmail, lang: "en", company_website: "" }),
  }));
  for (let i = 0; i < 3; i += 1) {
    assert.equal((await provider(`198.51.100.${50 + i}`)).status, 200);
  }
  assert.equal((await provider("198.51.100.60")).status, 429);
});

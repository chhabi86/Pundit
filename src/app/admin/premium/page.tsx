import { sql } from "@/lib/db";
import { PremiumAccessAdmin } from "@/components/admin/PremiumAccessAdmin";
import { PremiumEditor } from "@/components/admin/PremiumEditor";
import { requireAdminPage } from "@/lib/admin-guard";
import { getPremiumConfig } from "@/lib/premium";

type Offer = {
  id: string;
  name_en: string;
  description_en: string;
  price_note: string;
  status: string;
};

export default async function AdminPremiumPage() {
  if (!(await requireAdminPage())) return null;
  const config = await getPremiumConfig();
  const offers = await sql<Offer>("select id, name_en, description_en, price_note, status from premium_offers order by id");
  const users = await sql<{ id: string; contact: string; contact_kind: string; note: string }>(
    "select id, contact, contact_kind, note from premier_users order by created_at desc",
  );
  const phones = await sql<{
    id: string;
    phone: string;
    purpose: string;
    status: string;
    delivery_code: string | null;
    created_at: string;
  }>(
    `select r.id, r.phone, r.purpose, r.status, c.delivery_code, r.created_at::text as created_at
     from premium_phone_requests r
     left join premium_codes c on c.id = r.code_id
     order by r.created_at desc
     limit 50`,
  );
  const requests = await sql<{
    id: string;
    name: string;
    contact: string;
    contact_kind: string;
    note: string;
    status: string;
    hold_note: string;
    held_at: string | null;
    decided_by: string;
    created_at: string;
  }>(
    `select id, name, contact, contact_kind, note, status, hold_note, held_at::text as held_at, decided_by, created_at::text as created_at
     from premium_access_requests
     order by created_at desc
     limit 50`,
  );
  const emails = await sql<{ id: string; contact: string; purpose: string; delivery_code: string | null; created_at: string }>(
    `select id, contact, purpose, delivery_code, issued_at::text as created_at
     from premium_codes
     where contact_kind = 'email' and delivery_code is not null and delivered_at is null and expires_at > now()
     order by issued_at desc
     limit 50`,
  );
  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">Premium access</h1>
      <p className="mt-2 text-muted">Turn gating on or off, choose premium features, and manage Premier users. Payment is not connected.</p>
      <div className="mt-6">
        <PremiumAccessAdmin gating={config.gating} features={config.features} users={users} phones={phones} emails={emails} requests={requests} />
      </div>
      <h2 className="mt-10 font-serif text-3xl text-indigo">Premium placeholders</h2>
      <p className="mt-2 text-muted">These offers are listed for later.</p>
      <div className="mt-6"><PremiumEditor offers={offers} /></div>
    </div>
  );
}

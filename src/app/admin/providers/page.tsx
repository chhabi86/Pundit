import { ProviderModeration } from "@/components/admin/ProviderModeration";
import { requireAdminPage } from "@/lib/admin-guard";
import { sql } from "@/lib/db";

export default async function AdminProvidersPage() {
  if (!(await requireAdminPage())) return null;
  const offerings = await sql<{ id: string; title: string; kind: string; status: string; listing_id: string; hold_note: string; held_at: string | null; decided_by: string }>(
    "select id, title, kind, status, listing_id, hold_note, held_at::text as held_at, decided_by from provider_offerings order by created_at desc",
  );
  const images = await sql<{ id: string; listing_id: string; status: string; hold_note: string; held_at: string | null; decided_by: string }>(
    "select id, listing_id, status, hold_note, held_at::text as held_at, decided_by from provider_images order by created_at desc",
  );
  const pujas = await sql<{ id: string; name: string; cost: string; status: string; hold_note: string; held_at: string | null; decided_by: string }>(
    "select id, name, cost, status, hold_note, held_at::text as held_at, decided_by from temple_pujas order by created_at desc",
  );
  const orders = await sql<{ id: string; name: string; email: string | null; phone: string | null; note: string; status: string }>(
    "select id, name, email, phone, note, status from provider_orders order by created_at desc",
  );
  const templates = await sql<{ id: string; slug: string; name_en: string; engine: string }>(
    "select id, slug, name_en, engine from document_templates order by name_en",
  );
  const reports = await sql<{ id: string; target_type: string; target_id: string; reason: string; note: string; excerpt: string; status: string }>(
    "select id, target_type, target_id, reason, note, excerpt, status from content_reports order by created_at desc",
  ).catch(() => []);
  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">Provider listings</h1>
      <p className="mt-2 text-muted">Approve listings, pictures, and temple pujas. Order requests are listed below.</p>
      <div className="mt-6">
        <ProviderModeration offerings={offerings} images={images} pujas={pujas} orders={orders} templates={templates} reports={reports} />
      </div>
    </div>
  );
}

import { PanditBookingManager, type PanditBookingRow } from "@/components/admin/PanditBookingManager";
import { requireAdminPage } from "@/lib/admin-guard";
import { sql } from "@/lib/db";
import { listAllPandits } from "@/lib/pandits";

export default async function AdminPanditBookingsPage() {
  if (!(await requireAdminPage())) return null;
  const rows = await sql<PanditBookingRow>(
    `select b.id, b.name, b.email, b.phone, b.ritual, b.visit_mode, b.client_place_id, b.pandit_id,
            b.preferred_date, b.preferred_time, b.notes, b.status, b.meeting_link,
            b.quoted_fee::float8 as quoted_fee, b.commission_percent::float8 as commission_percent,
            b.commission_amount::float8 as commission_amount, b.is_sample,
            p.name as pandit_name, p.address as pandit_address
     from pandit_bookings b
     left join pandit_profiles p on p.id = b.pandit_id
     order by b.preferred_date desc, b.preferred_time desc`,
  );
  const pandits = await listAllPandits();
  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">Pandit bookings</h1>
      <p className="mt-2 text-muted">Assign or confirm the matched pandit, add a meeting link, and manage status. Fee fields are records only.</p>
      <div className="mt-6">
        <PanditBookingManager rows={rows} pandits={pandits.map((row) => ({ id: row.id, name: row.name, status: row.status }))} />
      </div>
    </div>
  );
}

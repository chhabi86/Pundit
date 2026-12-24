import { AppointmentManager, type AppointmentRow } from "@/components/admin/AppointmentManager";
import { requireAdminPage } from "@/lib/admin-guard";
import { sql } from "@/lib/db";
import { listAllJyotish } from "@/lib/directory";

export default async function AdminAppointmentsPage() {
  if (!(await requireAdminPage())) return null;
  const rows = await sql<AppointmentRow>(
    `select a.id, a.name, a.email, a.phone, a.birth_date, a.birth_time, a.birth_place, a.preferred_date, a.preferred_time,
            a.consultation_type, a.notes, a.status, a.horoscope_text, a.horoscope_shared, a.share_token, a.is_sample,
            a.jyotish_id, a.visit_mode, a.client_place_id, a.meeting_link,
            a.quoted_fee::float8 as quoted_fee, a.commission_percent::float8 as commission_percent,
            a.commission_amount::float8 as commission_amount,
            j.name as jyotish_name, j.address as jyotish_address
     from appointments a
     left join jyotish_profiles j on j.id = a.jyotish_id
     order by a.preferred_date desc, a.preferred_time desc`,
  );
  const jyotish = await listAllJyotish();
  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">Appointments</h1>
      <p className="mt-2 text-muted">Assign or confirm the matched Jyotish, add a meeting link for online sittings, and manage status.</p>
      <div className="mt-6">
        <AppointmentManager rows={rows} jyotish={jyotish.map((row) => ({ id: row.id, name: row.name, status: row.status }))} />
      </div>
    </div>
  );
}

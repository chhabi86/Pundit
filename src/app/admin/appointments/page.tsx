import { AppointmentManager, type AppointmentRow } from "@/components/admin/AppointmentManager";
import { sql } from "@/lib/db";

export default async function AdminAppointmentsPage() {
  const rows = await sql<AppointmentRow>(
    `select id, name, email, phone, birth_date, birth_time, birth_place, preferred_date, preferred_time,
            consultation_type, notes, status, horoscope_text, horoscope_shared, share_token, is_sample
     from appointments order by preferred_date desc, preferred_time desc`,
  );
  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">Appointments</h1>
      <p className="mt-2 text-muted">Confirm, complete, or cancel requests, and share a written horoscope.</p>
      <div className="mt-6">
        <AppointmentManager rows={rows} />
      </div>
    </div>
  );
}

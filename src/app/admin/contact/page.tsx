import { requireAdminPage } from "@/lib/admin-guard";
import { sql } from "@/lib/db";

type ContactRow = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  message: string;
  status: string;
  created_at: string;
};

export default async function AdminContactPage() {
  if (!(await requireAdminPage())) return null;
  const rows = await sql<ContactRow>(
    `select id, name, email, phone, message, status, created_at::text
     from contact_messages order by created_at desc`,
  );
  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">Contact messages</h1>
      <p className="mt-2 text-muted">Messages sent from the contact form.</p>
      <div className="mt-6 grid gap-4">
        {rows.length === 0 ? <p className="card p-5">No contact messages yet.</p> : null}
        {rows.map((row) => (
          <article key={row.id} className="card p-5">
            <p className="font-semibold text-indigo">{row.name}</p>
            <p className="text-sm text-muted">{[row.email, row.phone, row.created_at].filter(Boolean).join(" · ")}</p>
            <p className="mt-3 whitespace-pre-wrap leading-7">{row.message}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

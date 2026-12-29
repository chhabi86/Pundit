import { RegistrationManager } from "@/components/admin/RegistrationManager";
import { requireAdminPage } from "@/lib/admin-guard";
import { listAllListings } from "@/lib/directory-listings";

export default async function AdminRegistrationsPage() {
  if (!(await requireAdminPage())) return null;
  const rows = await listAllListings();
  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">Directory registrations</h1>
      <p className="mt-2 text-muted">Approve, reject, edit, or delete pandit, Jyotish, and temple registrations. Pending profiles stay hidden.</p>
      <div className="mt-6">
        <RegistrationManager rows={rows} />
      </div>
    </div>
  );
}

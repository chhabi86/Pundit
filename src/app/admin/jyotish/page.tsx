import { JyotishManager } from "@/components/admin/JyotishManager";
import { requireAdminPage } from "@/lib/admin-guard";
import { listAllJyotish } from "@/lib/directory";

export default async function AdminJyotishPage() {
  if (!(await requireAdminPage())) return null;
  const rows = await listAllJyotish();
  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">Jyotish profiles</h1>
      <p className="mt-2 text-muted">Add, edit, approve, or deactivate Jyotish. Pending registrations stay hidden from visitors.</p>
      <div className="mt-6">
        <JyotishManager rows={rows} />
      </div>
    </div>
  );
}

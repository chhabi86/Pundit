import { TempleManager } from "@/components/admin/TempleManager";
import { requireAdminPage } from "@/lib/admin-guard";
import { listAllTemples } from "@/lib/temples";

export default async function AdminTemplesPage() {
  if (!(await requireAdminPage())) return null;
  const rows = await listAllTemples();
  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">Temples</h1>
      <p className="mt-2 text-muted">Sample temples are labeled. Add real temple records here when they are ready.</p>
      <div className="mt-6"><TempleManager rows={rows} /></div>
    </div>
  );
}

import { PanditManager } from "@/components/admin/PanditManager";
import { listAllPandits } from "@/lib/pandits";

export default async function AdminPanditsPage() {
  const rows = await listAllPandits();
  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">Pandit profiles</h1>
      <p className="mt-2 text-muted">Add, edit, approve, or deactivate pandits. Fee and commission fields are records only. No payment is collected.</p>
      <div className="mt-6"><PanditManager rows={rows} /></div>
    </div>
  );
}

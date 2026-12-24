import { sql } from "@/lib/db";
import { PremiumEditor } from "@/components/admin/PremiumEditor";
import { requireAdminPage } from "@/lib/admin-guard";

type Offer = {
  id: string;
  name_en: string;
  description_en: string;
  price_note: string;
  status: string;
};

export default async function AdminPremiumPage() {
  if (!(await requireAdminPage())) return null;
  const offers = await sql<Offer>("select id, name_en, description_en, price_note, status from premium_offers order by id");
  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">Premium placeholders</h1>
      <p className="mt-2 text-muted">These offers are listed for later. Payment processing is not connected.</p>
      <div className="mt-6"><PremiumEditor offers={offers} /></div>
    </div>
  );
}

import { ContentForm } from "@/components/admin/ContentForm";
import { requireAdminPage } from "@/lib/admin-guard";
import { getProfile } from "@/lib/profile";

export default async function AdminContentPage() {
  if (!(await requireAdminPage())) return null;
  const profile = await getProfile();
  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">Site content</h1>
      <p className="mt-2 text-muted">Replace the sample biography, contact details, and hours for MandavPanchang.</p>
      <div className="mt-6">
        <ContentForm profile={profile} />
      </div>
    </div>
  );
}

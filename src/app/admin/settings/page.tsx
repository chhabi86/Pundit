import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireAdminPage } from "@/lib/admin-guard";
import { getSettings } from "@/lib/rashifal";

export default async function AdminSettingsPage() {
  if (!(await requireAdminPage())) return null;
  const settings = await getSettings();
  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">Settings</h1>
      <p className="mt-2 text-muted">Choose whether generated rashifal publishes automatically, and set consultation hours.</p>
      <div className="mt-6">
        <SettingsForm
          autoPublish={settings.rashifal_auto_publish}
          slotMinutes={settings.slot_minutes}
          workStart={settings.work_start}
          workEnd={settings.work_end}
          workDays={settings.work_days}
        />
      </div>
    </div>
  );
}

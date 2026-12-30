import Link from "next/link";
import { requireAdminPage } from "@/lib/admin-guard";
import { sql } from "@/lib/db";
import { currentRashifalDay, ensureToday, getSettings } from "@/lib/rashifal";
import { SITE_NAME } from "@/lib/site";

export default async function AdminHomePage() {
  if (!(await requireAdminPage())) return null;
  await ensureToday();
  const settings = await getSettings();
  const today = currentRashifalDay();
  const questions = await sql<{ count: string }>("select count(*)::text as count from questions where status = 'new'");
  const appointments = await sql<{ count: string }>(
    "select count(*)::text as count from appointments where status = 'requested'",
  );
  const pendingJyotish = await sql<{ count: string }>(
    "select count(*)::text as count from jyotish_profiles where status = 'pending'",
  );
  const rashifal = await sql<{ status: string; source: string }>(
    "select status, source from rashifal_days where day = $1",
    [today],
  );
  const phoneCodes = await sql<{ count: string }>(
    "select count(*)::text as count from premium_phone_requests where status = 'new'",
  ).catch(() => [{ count: "0" }]);

  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">{SITE_NAME} overview</h1>
      <p className="mt-2 text-muted">New questions, pending appointments, and today’s rashifal.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <Link href="/admin/premium" className="card p-5 no-underline">
          <p className="text-sm text-muted">Phone access codes</p>
          <p className="mt-2 font-serif text-4xl text-indigo">{phoneCodes[0]?.count ?? "0"}</p>
        </Link>
        <Link href="/admin/jyotish" className="card p-5 no-underline">
          <p className="text-sm text-muted">Pending Jyotish</p>
          <p className="mt-2 font-serif text-4xl text-indigo">{pendingJyotish[0]?.count ?? "0"}</p>
        </Link>
        <Link href="/admin/questions" className="card p-5 no-underline">
          <p className="text-sm text-muted">New questions</p>
          <p className="mt-2 font-serif text-4xl text-indigo">{questions[0]?.count ?? "0"}</p>
        </Link>
        <Link href="/admin/appointments" className="card p-5 no-underline">
          <p className="text-sm text-muted">Pending appointments</p>
          <p className="mt-2 font-serif text-4xl text-indigo">{appointments[0]?.count ?? "0"}</p>
        </Link>
        <Link href="/admin/rashifal" className="card p-5 no-underline">
          <p className="text-sm text-muted">Today’s rashifal</p>
          <p className="mt-2 font-serif text-3xl text-indigo">{rashifal[0]?.status ?? "missing"}</p>
          <p className="mt-1 text-sm text-muted">
            {today} · {rashifal[0]?.source ?? "not generated"} · auto-publish {settings.rashifal_auto_publish ? "on" : "off"}
          </p>
        </Link>
      </div>
    </div>
  );
}

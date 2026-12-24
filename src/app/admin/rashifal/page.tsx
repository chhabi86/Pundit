import Link from "next/link";
import { RashifalEditor } from "@/components/admin/RashifalEditor";
import { requireAdminPage } from "@/lib/admin-guard";
import { currentRashifalDay, ensureRecentDays, getDayWithEntries, getSettings, listAllDays } from "@/lib/rashifal";

export default async function AdminRashifalPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string }>;
}) {
  if (!(await requireAdminPage())) return null;
  await ensureRecentDays();
  const settings = await getSettings();
  const today = currentRashifalDay();
  const params = await searchParams;
  const day = params.day && /^\d{4}-\d{2}-\d{2}$/.test(params.day) ? params.day : today;
  const record = await getDayWithEntries(day);
  const days = await listAllDays(30);

  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">Daily rashifal</h1>
      <p className="mt-2 max-w-3xl text-muted">
        Each day is calculated from Lahiri sidereal transits at sunrise in Etna, Ohio. Review the basis, edit the wording,
        publish, or regenerate. Generated posts {settings.rashifal_auto_publish ? "go live automatically" : "wait for approval"}.
      </p>
      {record?.panchang ? (
        <p className="mt-3 text-sm text-muted">
          Sunrise {record.panchang.sunriseNpt} · Etna, Ohio · {record.panchang.tithiEn} · {record.panchang.nakshatraEn} pada{" "}
          {record.panchang.nakshatraPada} · Moon in {record.panchang.moonRashiRoman} · ayanamsa{" "}
          {record.panchang.ayanamsa.toFixed(4)}°
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        {days.map((item) => (
          <Link
            key={item.day}
            href={`/admin/rashifal?day=${item.day}`}
            className={`rounded-full border px-3 py-1 text-sm no-underline ${item.day === day ? "border-indigo bg-indigo text-white" : "border-line bg-white"}`}
          >
            {item.day} · {item.status}
          </Link>
        ))}
      </div>
      <div className="mt-6">
        {record ? (
          <RashifalEditor day={record.day.day} status={record.day.status} source={record.day.source} entries={record.entries} />
        ) : (
          <p className="card p-5">No rashifal for this day yet.</p>
        )}
      </div>
    </div>
  );
}

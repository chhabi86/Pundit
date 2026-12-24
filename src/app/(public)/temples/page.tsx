import type { Metadata } from "next";
import { TempleSearch } from "@/components/TempleSearch";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";

export const metadata: Metadata = {
  title: "Hindu temples nearby",
  description: "Search for real Hindu temples near your selected state or province, with address, distance, and map links.",
};

export default async function TemplesPage() {
  const lang = await getLang();
  const place = await getPlace();
  return (
    <section className="shell py-12">
      <h1 className="font-serif text-5xl text-indigo">{t(lang, "templeTitle")}</h1>
      <p className="mt-4 max-w-3xl leading-8 text-muted">{t(lang, "templeLead")}</p>
      <div className="mt-6">
        <TempleSearch lang={lang} placeId={place.id} />
      </div>
    </section>
  );
}

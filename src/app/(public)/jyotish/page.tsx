import type { Metadata } from "next";
import { LocalDirectory } from "@/components/LocalDirectory";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";

export const metadata: Metadata = {
  title: "Jyotish directory",
  description: "Find approved Jyotish and nearby Hindu temples, or ask BajgainJotish to match a local Jyotish.",
};

export default async function JyotishDirectoryPage() {
  const lang = await getLang();
  const place = await getPlace();
  return (
    <section className="shell py-12">
      <h1 className="font-serif text-5xl text-indigo">{t(lang, "directoryTitle")}</h1>
      <p className="mt-4 max-w-3xl leading-8 text-muted">{t(lang, "directoryLead")}</p>
      <div className="mt-6">
        <LocalDirectory lang={lang} placeId={place.id} kind="jyotish" />
      </div>
    </section>
  );
}

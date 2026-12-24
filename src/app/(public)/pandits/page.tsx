import type { Metadata } from "next";
import { LocalDirectory } from "@/components/LocalDirectory";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";

export const metadata: Metadata = {
  title: "Pandits",
  description: "Find approved pandits and nearby temple priest services, or ask BajgainJotish to match a local pandit.",
};

export default async function PanditsPage() {
  const lang = await getLang();
  const place = await getPlace();
  return (
    <section className="shell py-12">
      <h1 className="font-serif text-5xl text-indigo">{t(lang, "panditTitle")}</h1>
      <p className="mt-4 max-w-3xl leading-8 text-muted">{t(lang, "panditLead")}</p>
      <div className="mt-6">
        <LocalDirectory lang={lang} placeId={place.id} kind="pandit" />
      </div>
    </section>
  );
}

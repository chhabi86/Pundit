import type { Metadata } from "next";
import { KundliForm } from "@/components/KundliForm";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { zoneOffsetMinutes } from "@/lib/localtime";
import { getPlace } from "@/lib/place";

export const metadata: Metadata = { title: "Kundli" };

export default async function KundliPage() {
  const lang = await getLang();
  const place = await getPlace();
  return (
    <section className="shell py-12">
      <h1 className="font-serif text-5xl text-indigo">{t(lang, "kundliTitle")}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">{t(lang, "kundliLead")}</p>
      <div className="mt-8">
        <KundliForm
          lang={lang}
          latitude={place.latitude}
          longitude={place.longitude}
          utcOffsetMinutes={zoneOffsetMinutes(new Date(), place.timeZone)}
        />
      </div>
    </section>
  );
}

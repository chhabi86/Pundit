import type { Metadata } from "next";
import { MatchForm } from "@/components/MatchForm";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Matching" };

export default async function MatchingPage() {
  const lang = await getLang();
  return (
    <section className="shell py-12">
      <h1 className="font-serif text-5xl text-indigo">{t(lang, "matchTitle")}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">{t(lang, "matchLead")}</p>
      <div className="mt-8">
        <MatchForm lang={lang} />
      </div>
    </section>
  );
}

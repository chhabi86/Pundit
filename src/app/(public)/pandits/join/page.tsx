import type { Metadata } from "next";
import { JoinPanditForm } from "@/components/JoinPanditForm";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Register as a pandit" };

export default async function JoinPanditPage() {
  const lang = await getLang();
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <h1 className="font-serif text-5xl text-indigo">{t(lang, "joinPandit")}</h1>
        <p className="mt-4 leading-8 text-muted">{t(lang, "joinPanditLead")}</p>
      </div>
      <JoinPanditForm lang={lang} />
    </section>
  );
}

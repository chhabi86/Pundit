import type { Metadata } from "next";
import { JoinPanditForm } from "@/components/JoinPanditForm";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { pageSeo } from "@/lib/site";

export const metadata: Metadata = { ...pageSeo("/pandits/join"), title: "Register as a pandit" };

export default async function JoinPanditPage() {
  const lang = await getLang();
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <PageBanner title={t(lang, "joinPandit")} lead={t(lang, "joinPanditLead")} />
      </div>
      <JoinPanditForm lang={lang} />
    </section>
  );
}

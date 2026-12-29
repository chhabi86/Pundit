import type { Metadata } from "next";
import { JoinForm } from "@/components/JoinForm";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { pageSeo } from "@/lib/site";

export const metadata: Metadata = { ...pageSeo("/jyotish/join"), title: "Register as a Jyotish" };

export default async function JoinPage() {
  const lang = await getLang();
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <PageBanner title={t(lang, "joinTitle")} lead={t(lang, "joinLead")} />
      </div>
      <JoinForm lang={lang} />
    </section>
  );
}

import type { Metadata } from "next";
import { PageBanner } from "@/components/PageBanner";
import { QuestionForm } from "@/components/QuestionForm";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { pageSeo } from "@/lib/site";

export const metadata: Metadata = { ...pageSeo("/ask"), title: "Ask a question" };

export default async function AskPage() {
  const lang = await getLang();
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <PageBanner title={t(lang, "askTitle")} lead={t(lang, "askLead")} />
      </div>
      <QuestionForm lang={lang} />
    </section>
  );
}

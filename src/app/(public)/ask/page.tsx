import type { Metadata } from "next";
import { QuestionForm } from "@/components/QuestionForm";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Ask a question" };

export default async function AskPage() {
  const lang = await getLang();
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <h1 className="font-serif text-5xl text-indigo">{t(lang, "askTitle")}</h1>
        <p className="mt-4 leading-8 text-muted">{t(lang, "askLead")}</p>
      </div>
      <QuestionForm lang={lang} />
    </section>
  );
}

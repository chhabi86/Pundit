import { PageBanner } from "@/components/PageBanner";
import { QuestionForm } from "@/components/QuestionForm";
import { getLang } from "@/lib/lang";
import { nowInZone } from "@/lib/localtime";
import { getPlace } from "@/lib/place";
import { t } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/ask");
}

export default async function AskPage() {
  const lang = await getLang();
  const place = await getPlace();
  const now = nowInZone(place.timeZone);
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <PageBanner title={t(lang, "askTitle")} lead={t(lang, "askLead")} />
      </div>
      <QuestionForm key={place.id} lang={lang} defaultDate={now.date} defaultTime={now.time} />
    </section>
  );
}

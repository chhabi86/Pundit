import { JoinForm } from "@/components/JoinForm";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/jyotish/join");
}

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

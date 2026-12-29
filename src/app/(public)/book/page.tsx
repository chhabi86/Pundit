import type { Metadata } from "next";
import { BookingForm } from "@/components/BookingForm";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";
import { pageSeo } from "@/lib/site";

export const metadata: Metadata = { ...pageSeo("/book"),
  title: "Book a Jyotish",
  description: "Book a local Jyotish through MandavPanchang for an in-person visit or an online sitting.",
};

export default async function BookPage({ searchParams }: { searchParams: Promise<{ jyotish?: string; match?: string; place?: string }> }) {
  const lang = await getLang();
  const place = await getPlace();
  const params = await searchParams;
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <PageBanner title={t(lang, "bookTitle")} lead={t(lang, "bookLead")} />
      </div>
      <BookingForm lang={lang} placeId={params.place || place.id} initialJyotishId={params.match === "1" ? "match" : params.jyotish} />
    </section>
  );
}

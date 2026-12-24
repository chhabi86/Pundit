import type { Metadata } from "next";
import { BookingForm } from "@/components/BookingForm";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";

export const metadata: Metadata = {
  title: "Book a Jyotish",
  description: "Book a local Jyotish through BajgainJotish for an in-person visit or an online sitting.",
};

export default async function BookPage({ searchParams }: { searchParams: Promise<{ jyotish?: string; match?: string; place?: string }> }) {
  const lang = await getLang();
  const place = await getPlace();
  const params = await searchParams;
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <h1 className="font-serif text-5xl text-indigo">{t(lang, "bookTitle")}</h1>
        <p className="mt-4 leading-8 text-muted">{t(lang, "bookLead")}</p>
      </div>
      <BookingForm lang={lang} placeId={params.place || place.id} initialJyotishId={params.match === "1" ? "match" : params.jyotish} />
    </section>
  );
}

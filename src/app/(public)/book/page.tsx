import { BookingForm } from "@/components/BookingForm";
import { PageBanner } from "@/components/PageBanner";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { nowInZone } from "@/lib/localtime";
import { getPlace } from "@/lib/place";
import { placeById } from "@/lib/places";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return pageMetadata("/book");
}

export default async function BookPage({ searchParams }: { searchParams: Promise<{ jyotish?: string; match?: string; place?: string }> }) {
  const lang = await getLang();
  const place = await getPlace();
  const params = await searchParams;
  const bookingPlace = placeById(params.place || place.id);
  const now = nowInZone(bookingPlace.timeZone);
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <PageBanner title={t(lang, "bookTitle")} lead={t(lang, "bookLead")} />
      </div>
      <BookingForm key={params.place || place.id} lang={lang} placeId={params.place || place.id} initialJyotishId={params.match === "1" ? "match" : params.jyotish} defaultDate={now.date} defaultTime={now.time} />
    </section>
  );
}

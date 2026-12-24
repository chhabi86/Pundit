import type { Metadata } from "next";
import { BookingForm } from "@/components/BookingForm";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Book appointment" };

export default async function BookPage() {
  const lang = await getLang();
  return (
    <section className="shell grid gap-8 py-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <h1 className="font-serif text-5xl text-indigo">{t(lang, "bookTitle")}</h1>
        <p className="mt-4 leading-8 text-muted">{t(lang, "bookLead")}</p>
      </div>
      <BookingForm lang={lang} />
    </section>
  );
}

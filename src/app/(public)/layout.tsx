import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { NativeBridge } from "@/components/NativeBridge";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";
import { getProfile } from "@/lib/profile";
import { ensureRecentDays } from "@/lib/rashifal";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const place = await getPlace();
  await ensureRecentDays().catch(() => undefined);
  const profile = await getProfile();
  const nav = [
    { href: "/", ne: t("ne", "navHome"), en: "Home" },
    { href: "/patro", ne: t("ne", "navPatro"), en: "Nepali Patro" },
    { href: "/lagan", ne: "लगन र साइत", en: "Lagan & Sait" },
    { href: "/festivals", ne: "चाडपर्व", en: "Festivals" },
    { href: "/ekadashi", ne: "एकादशी", en: "Ekadashi" },
    { href: "/about", ne: t("ne", "navAbout"), en: "About" },
    { href: "/services", ne: t("ne", "navServices"), en: "Services" },
    { href: "/rashifal", ne: t("ne", "navRashifal"), en: "Daily Rashifal" },
    { href: "/kundli", ne: t("ne", "navKundli"), en: "Kundli" },
    { href: "/matching", ne: t("ne", "navMatch"), en: "Matching" },
    { href: "/ask", ne: t("ne", "navAsk"), en: "Ask a Question" },
    { href: "/jyotish", ne: t("ne", "navJyotish"), en: "Jyotish" },
    { href: "/pandits", ne: t("ne", "navPandits"), en: "Pandits" },
    { href: "/temples", ne: t("ne", "navTemples"), en: "Temples" },
    { href: "/book", ne: t("ne", "navBook"), en: "Book Appointment" },
    { href: "/contact", ne: t("ne", "navContact"), en: "Contact" },
  ];

  return (
    <div lang={lang} className={lang === "ne" ? "lang-ne" : undefined}>
      <a className="skip-link" href="#content">
        {t(lang, "skip")}
      </a>
      <Header
        lang={lang}
        nav={nav}
        language={t(lang, "language")}
        english={t(lang, "english")}
        nepali={t(lang, "nepali")}
        placeId={place.id}
        placeLabel={t(lang, "placeLabel")}
      />
      <NativeBridge lang={lang} />
      <main id="content">{children}</main>
      <Footer
        lang={lang}
        profile={profile}
        disclaimer={t(lang, "disclaimer")}
        rights={t(lang, "footerRights")}
        adminLink={t(lang, "adminLink")}
        contact={t(lang, "navContact")}
      />
    </div>
  );
}

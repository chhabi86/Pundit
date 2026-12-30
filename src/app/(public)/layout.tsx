import { ApprovalBanner } from "@/components/ApprovalBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { NativeBridge } from "@/components/NativeBridge";
import { PremiumPrintGuard } from "@/components/PremiumPrintGuard";
import { PremiumPrintSignature } from "@/components/PremiumPrintSignature";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";
import { getPremiumViewer } from "@/lib/premium";
import { showPremiumPrintSignature } from "@/lib/premium-signature";
import { getProfile } from "@/lib/profile";
import { ensureRecentDays } from "@/lib/rashifal";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const place = await getPlace();
  await ensureRecentDays().catch(() => undefined);
  const profile = await getProfile();
  const premium = await getPremiumViewer().catch(() => ({
    gating: false,
    features: [],
    unlocked: false,
    premier: false,
    expiresAt: null,
  }));
  const signedPrint = showPremiumPrintSignature(premium);
  const nav = [
    { href: "/", ne: t("ne", "navHome"), en: "Home", hi: t("hi", "navHome") },
    { href: "/patro", ne: t("ne", "navPatro"), en: "Nepali Patro", hi: t("hi", "navPatro") },
    { href: "/lagan", ne: "लगन र साइत", en: "Lagan & Sait", hi: "लग्न और साइत" },
    { href: "/festivals", ne: "चाडपर्व", en: "Festivals", hi: "पर्व" },
    { href: "/ekadashi", ne: "एकादशी", en: "Ekadashi", hi: "एकादशी" },
    { href: "/about", ne: t("ne", "navAbout"), en: "About", hi: t("hi", "navAbout") },
    { href: "/services", ne: t("ne", "navServices"), en: "Services", hi: t("hi", "navServices") },
    { href: "/rashifal", ne: t("ne", "navRashifal"), en: "Daily Rashifal", hi: t("hi", "navRashifal") },
    { href: "/kundli", ne: t("ne", "navKundli"), en: "Kundli", hi: t("hi", "navKundli") },
    { href: "/matching", ne: t("ne", "navMatch"), en: "Matching", hi: t("hi", "navMatch") },
    { href: "/ask", ne: t("ne", "navAsk"), en: "Ask a Question", hi: t("hi", "navAsk") },
    { href: "/jyotish", ne: t("ne", "navJyotish"), en: "Jyotish", hi: t("hi", "navJyotish") },
    { href: "/pandits", ne: t("ne", "navPandits"), en: "Pandits", hi: t("hi", "navPandits") },
    { href: "/temples", ne: t("ne", "navTemples"), en: "Temples", hi: t("hi", "navTemples") },
    { href: "/book", ne: t("ne", "navBook"), en: "Book Appointment", hi: t("hi", "navBook") },
    { href: "/contact", ne: t("ne", "navContact"), en: "Contact", hi: t("hi", "navContact") },
  ];

  return (
    <div lang={lang} className={lang === "ne" ? "lang-ne" : lang === "hi" ? "lang-hi" : undefined}>
      <a className="skip-link" href="#content">
        {t(lang, "skip")}
      </a>
      <Header
        lang={lang}
        nav={nav}
        language={t(lang, "language")}
        english={t(lang, "english")}
        nepali={t(lang, "nepali")}
        hindi="हिन्दी"
        placeId={place.id}
        placeLabel={t(lang, "placeLabel")}
      />
      <NativeBridge lang={lang} />
      <main id="content">{children}</main>
      {premium.gating ? (
        <PremiumPrintGuard
          lang={lang}
          gating={premium.gating}
          features={premium.features}
          unlocked={premium.unlocked}
          signedPrint={signedPrint}
        />
      ) : null}
      <PremiumPrintSignature lang={lang} show={signedPrint} />
      <ApprovalBanner lang={lang} placement="footer" />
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

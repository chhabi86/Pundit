import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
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
    { href: "/", label: t(lang, "navHome") },
    { href: "/about", label: t(lang, "navAbout") },
    { href: "/services", label: t(lang, "navServices") },
    { href: "/rashifal", label: t(lang, "navRashifal") },
    { href: "/kundli", label: t(lang, "navKundli") },
    { href: "/matching", label: t(lang, "navMatch") },
    { href: "/ask", label: t(lang, "navAsk") },
    { href: "/jyotish", label: t(lang, "navJyotish") },
    { href: "/pandits", label: t(lang, "navPandits") },
    { href: "/temples", label: t(lang, "navTemples") },
    { href: "/book", label: t(lang, "navBook") },
    { href: "/contact", label: t(lang, "navContact") },
  ];

  return (
    <div lang={lang} className={lang === "ne" ? "lang-ne" : undefined}>
      <a className="skip-link" href="#content">
        {t(lang, "skip")}
      </a>
      <Header
        lang={lang}
        nav={nav}
        menu={t(lang, "menu")}
        closeMenu={t(lang, "closeMenu")}
        language={t(lang, "language")}
        english={t(lang, "english")}
        nepali={t(lang, "nepali")}
        placeId={place.id}
        placeLabel={t(lang, "placeLabel")}
      />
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

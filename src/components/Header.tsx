"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { PlacePicker } from "./PlacePicker";
import { MobileNav } from "./MobileNav";
import { ACCOUNT_LINKS, PRIMARY_NAV, type NavText } from "@/lib/nav";
import { brandName, type Lang } from "@/lib/site";

function NavLabel({ lang, text }: { lang: Lang; text: NavText }) {
  if (lang === "hi") {
    return (
      <span className="nav-bilingual">
        <span className="nav-bilingual-ne">{text.hi}</span>
      </span>
    );
  }
  return (
    <span className="nav-bilingual">
      <span className="nav-bilingual-ne">{text.ne}</span>
      <span className="nav-bilingual-en">({text.en})</span>
    </span>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header({
  lang,
  language,
  english,
  nepali,
  hindi,
  placeId,
  placeLabel,
  timeZoneLabel,
  accountLabel,
  hidePremium = false,
}: {
  lang: Lang;
  language: string;
  english: string;
  nepali: string;
  hindi: string;
  placeId: string;
  placeLabel: string;
  timeZoneLabel: string;
  accountLabel: string;
  hidePremium?: boolean;
}) {
  const pathname = usePathname();
  const registerLabel = lang === "hi" ? "पंजीकरण" : lang === "ne" ? "दर्ता गर्नुहोस्" : "Register";
  const registerSub = lang === "hi" ? "पंडित · ज्योतिष · मंदिर" : lang === "ne" ? "पण्डित · ज्योतिषी · मन्दिर" : "Pandit · Jyotish · Temple";

  const account = (
    <nav className="site-account" aria-label={accountLabel}>
      {ACCOUNT_LINKS.filter((item) => !(hidePremium && item.en === "Premium access")).map((item) => (
        <Link key={item.en} href={item.href} className="site-account-link no-underline">
          <NavLabel lang={lang} text={item} />
        </Link>
      ))}
    </nav>
  );

  return (
    <header className="site-header sticky top-0 z-30">
      <div className="site-header-wide">
      <div className="site-ornament" aria-hidden="true" />
      <div className="shell flex items-center gap-2 py-2 lg:py-3">
        <Link href="/" className="mr-auto min-w-0 no-underline" aria-label={brandName(lang)}>
          <Logo lang={lang} />
        </Link>
        <div className="hidden min-w-0 items-center gap-2 lg:flex">
          <PlacePicker lang={lang} placeId={placeId} label={placeLabel} timeZoneLabel={timeZoneLabel} />
        </div>
        <Link href="/register" className="register-cta no-underline">
          <span className="register-cta-icon" aria-hidden="true">ॐ</span>
          <span className="register-cta-copy">
            <span className="register-cta-label">{registerLabel}</span>
            <span className="register-cta-sub">{registerSub}</span>
          </span>
        </Link>
        <div className="hidden items-center gap-2 lg:flex">
          <LanguageSwitcher lang={lang} english={english} nepali={nepali} hindi={hindi} label={language} />
          {account}
        </div>
      </div>
      <div className="shell flex min-w-0 flex-wrap items-center gap-2 pb-2 lg:hidden">
        <PlacePicker lang={lang} placeId={placeId} label={placeLabel} timeZoneLabel={timeZoneLabel} />
        <LanguageSwitcher lang={lang} english={english} nepali={nepali} hindi={hindi} label={language} />
        {account}
      </div>
      <nav className="shell hidden flex-wrap items-stretch justify-center gap-x-3 gap-y-2 pb-3 lg:flex" aria-label="Primary">
        {PRIMARY_NAV.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`nav-bilingual-link no-underline ${active ? "is-active" : ""}`}
            >
              <NavLabel lang={lang} text={item} />
            </Link>
          );
        })}
      </nav>
      <nav className="mobile-nav shell lg:hidden" aria-label="Primary">
        {PRIMARY_NAV.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`mobile-nav-link no-underline ${active ? "is-active" : ""}`}
            >
              <NavLabel lang={lang} text={item} />
            </Link>
          );
        })}
      </nav>
      </div>
      <MobileNav
        lang={lang}
        language={language}
        english={english}
        nepali={nepali}
        hindi={hindi}
        placeId={placeId}
        placeLabel={placeLabel}
        timeZoneLabel={timeZoneLabel}
        hidePremium={hidePremium}
      />
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { PlacePicker } from "./PlacePicker";
import { SITE_NAME, SITE_NAME_NE, type Lang } from "@/lib/site";

type Nav = { href: string; ne: string; en: string }[];

function NavLabel({ ne, en }: { ne: string; en: string }) {
  return (
    <span className="nav-bilingual">
      <span className="nav-bilingual-ne">{ne}</span>
      <span className="nav-bilingual-en">({en})</span>
    </span>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header({
  lang,
  nav,
  language,
  english,
  nepali,
  placeId,
  placeLabel,
}: {
  lang: Lang;
  nav: Nav;
  language: string;
  english: string;
  nepali: string;
  placeId: string;
  placeLabel: string;
}) {
  const pathname = usePathname();

  return (
    <header className="site-header sticky top-0 z-30">
      <div className="site-ornament" aria-hidden="true" />
      <div className="shell flex items-center gap-2 py-2 lg:py-3">
        <Link href="/" className="mr-auto min-w-0 no-underline" aria-label={lang === "ne" ? SITE_NAME_NE : SITE_NAME}>
          <Logo lang={lang} />
        </Link>
        <div className="hidden min-w-0 items-center gap-2 lg:flex">
          <PlacePicker lang={lang} placeId={placeId} label={placeLabel} />
        </div>
        <Link href="/register" className="register-cta no-underline">
          <span className="register-cta-icon" aria-hidden="true">ॐ</span>
          <span className="register-cta-copy">
            <span className="register-cta-label">{lang === "ne" ? "दर्ता गर्नुहोस्" : "Register"}</span>
            <span className="register-cta-sub">{lang === "ne" ? "पण्डित · ज्योतिषी · मन्दिर" : "Pandit · Jyotish · Temple"}</span>
          </span>
        </Link>
        <div className="hidden lg:block">
          <LanguageSwitcher lang={lang} english={english} nepali={nepali} label={language} />
        </div>
      </div>
      <div className="shell flex min-w-0 flex-wrap items-center gap-2 pb-2 lg:hidden">
        <PlacePicker lang={lang} placeId={placeId} label={placeLabel} />
        <LanguageSwitcher lang={lang} english={english} nepali={nepali} label={language} />
      </div>
      <nav className="shell hidden flex-wrap items-stretch justify-center gap-x-3 gap-y-2 pb-3 lg:flex" aria-label="Primary">
        {nav.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`nav-bilingual-link no-underline ${active ? "is-active" : ""}`}
            >
              <NavLabel ne={item.ne} en={item.en} />
            </Link>
          );
        })}
      </nav>
      <nav className="mobile-nav shell lg:hidden" aria-label="Primary">
        {nav.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`mobile-nav-link no-underline ${active ? "is-active" : ""}`}
            >
              <NavLabel ne={item.ne} en={item.en} />
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

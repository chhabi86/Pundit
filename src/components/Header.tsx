"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { PlacePicker } from "./PlacePicker";
import type { Lang } from "@/lib/site";

type Nav = { href: string; ne: string; en: string }[];

function NavLabel({ ne, en }: { ne: string; en: string }) {
  return (
    <span className="nav-bilingual">
      <span className="nav-bilingual-ne">{ne}</span>
      <span className="nav-bilingual-en">({en})</span>
    </span>
  );
}

export function Header({
  lang,
  nav,
  menu,
  closeMenu,
  language,
  english,
  nepali,
  placeId,
  placeLabel,
}: {
  lang: Lang;
  nav: Nav;
  menu: string;
  closeMenu: string;
  language: string;
  english: string;
  nepali: string;
  placeId: string;
  placeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-[#f6f0e6]/95 backdrop-blur">
      <div className="shell flex items-center gap-2 py-3">
        <Link href="/" className="mr-auto min-w-0 no-underline" aria-label="BajgainJotish">
          <Logo />
        </Link>
        <button
          type="button"
          className="btn btn-primary menu-toggle shrink-0 px-3 py-2 text-sm"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? closeMenu : menu}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? (lang === "ne" ? "बन्द / Close" : "Close / बन्द") : "मेनु / Menu"}
        </button>
        <div className="hidden min-w-0 items-center gap-2 lg:flex">
          <PlacePicker lang={lang} placeId={placeId} label={placeLabel} />
          <LanguageSwitcher lang={lang} english={english} nepali={nepali} label={language} />
        </div>
      </div>
      <div className="shell flex min-w-0 flex-wrap items-center gap-2 pb-3 lg:hidden">
        <PlacePicker lang={lang} placeId={placeId} label={placeLabel} />
        <LanguageSwitcher lang={lang} english={english} nepali={nepali} label={language} />
      </div>
      <nav className="shell hidden flex-wrap items-stretch justify-center gap-x-3 gap-y-2 pb-3 lg:flex" aria-label="Primary">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="nav-bilingual-link text-indigo no-underline hover:text-gold"
          >
            <NavLabel ne={item.ne} en={item.en} />
          </Link>
        ))}
      </nav>
      {open ? (
        <nav id="mobile-nav" className="mobile-nav lg:hidden" aria-label="Primary">
          <div className="shell grid grid-cols-2 gap-2">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="min-h-14 rounded-xl border border-line bg-card px-3 py-2 no-underline"
                onClick={() => setOpen(false)}
              >
                <NavLabel ne={item.ne} en={item.en} />
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

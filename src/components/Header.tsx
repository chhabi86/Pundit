"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import type { Lang } from "@/lib/site";

type Nav = { href: string; label: string }[];

export function Header({
  lang,
  nav,
  menu,
  closeMenu,
  language,
  english,
  nepali,
}: {
  lang: Lang;
  nav: Nav;
  menu: string;
  closeMenu: string;
  language: string;
  english: string;
  nepali: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-[#f6f0e6]/90 backdrop-blur">
      <div className="shell flex items-center justify-between gap-4 py-3">
        <Link href="/" className="no-underline" aria-label="BajgainJotish">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-4 lg:flex" aria-label="Primary">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="text-sm font-medium text-indigo no-underline hover:text-gold">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitcher lang={lang} english={english} nepali={nepali} label={language} />
          <button
            type="button"
            className="btn btn-ghost menu-toggle px-3 py-2"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? closeMenu : menu}
          </button>
        </div>
      </div>
      {open ? (
        <nav id="mobile-nav" className="shell grid gap-2 pb-4 lg:hidden" aria-label="Primary">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-xl border border-line bg-card px-3 py-2 no-underline"
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}

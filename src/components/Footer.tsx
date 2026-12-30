import Link from "next/link";
import { ContactLink } from "./ContactLink";
import { Logo } from "./Logo";
import { FOOTER_LINKS, PRIMARY_NAV, navLabel } from "@/lib/nav";
import { brandName, usesDevanagari } from "@/lib/site";
import type { SiteProfile } from "@/lib/profile";
import type { Lang } from "@/lib/site";

export function Footer({
  lang,
  profile,
  disclaimer,
  rights,
  adminLink,
  contact,
}: {
  lang: Lang;
  profile: SiteProfile;
  disclaimer: string;
  rights: string;
  adminLink: string;
  contact: string;
}) {
  const address = lang === "en" ? profile.address_en : profile.address_ne;
  return (
    <footer className="site-footer mt-16">
      <div className="shell site-footer-grid">
        <div>
          <Logo compact lang={lang} />
          <p className="mt-3 max-w-xl text-sm leading-6">{disclaimer}</p>
        </div>
        <nav className="site-footer-nav" aria-label={lang === "hi" ? "पाद लेख" : lang === "ne" ? "फुटर" : "Footer"}>
          {PRIMARY_NAV.map((entry) => {
            if (entry.kind === "link") {
              return (
                <p key={entry.href}>
                  <Link href={entry.href}>{navLabel(lang, entry)}</Link>
                </p>
              );
            }
            return (
              <div key={entry.id}>
                <p className="font-semibold">{navLabel(lang, entry)}</p>
                {entry.items.map((item) => (
                  <p key={item.href}>
                    <Link href={item.href}>{navLabel(lang, item)}</Link>
                  </p>
                ))}
              </div>
            );
          })}
          <div>
            <p className="font-semibold">{lang === "hi" ? "और" : lang === "ne" ? "थप" : "More"}</p>
            {FOOTER_LINKS.map((item) => (
              <p key={`${item.href}-${item.en}`}>
                <Link href={item.href}>{navLabel(lang, item)}</Link>
              </p>
            ))}
          </div>
        </nav>
        <div className="text-sm leading-7">
          <p className="font-semibold">{contact}</p>
          <p>{brandName(lang)}</p>
          {profile.phone ? (
            <p>
              <ContactLink kind="phone" value={profile.phone} />
            </p>
          ) : null}
          {profile.email ? (
            <p>
              <ContactLink kind="email" value={profile.email} />
            </p>
          ) : null}
          {address ? <p>{address}</p> : null}
          <p className="mt-3">
            <Link href="/admin">{adminLink}</Link>
          </p>
        </div>
      </div>
      <div className="site-footer-base py-4 text-center text-sm">
        © {usesDevanagari(lang) ? String(new Date().getFullYear()).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]) : new Date().getFullYear()}{" "}
        {brandName(lang)}. {rights}.
      </div>
    </footer>
  );
}

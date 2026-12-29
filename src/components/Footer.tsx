import Link from "next/link";
import { ContactLink } from "./ContactLink";
import { Logo } from "./Logo";
import { SITE_NAME, SITE_NAME_NE } from "@/lib/site";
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
  const address = lang === "ne" ? profile.address_ne : profile.address_en;
  return (
    <footer className="site-footer mt-16">
      <div className="shell grid gap-8 py-10 md:grid-cols-[1.2fr_1fr]">
        <div>
          <Logo compact lang={lang} />
          <p className="mt-3 max-w-xl text-sm leading-6">{disclaimer}</p>
        </div>
        <div className="text-sm leading-7">
          <p className="font-semibold">{contact}</p>
          <p>{lang === "ne" ? "माण्डव पञ्चाङ्ग" : "Mandav Panchang"}</p>
          {profile.phone ? <p><ContactLink kind="phone" value={profile.phone} /></p> : null}
          {profile.email ? <p><ContactLink kind="email" value={profile.email} /></p> : null}
          {address ? <p>{address}</p> : null}
          <p className="mt-3">
            <Link href="/register">{lang === "ne" ? "पण्डित, ज्योतिष र मन्दिर दर्ता" : "Register a pandit, Jyotish, or temple"}</Link>
          </p>
          <p>
            <Link href="/privacy">{lang === "ne" ? "गोपनीयता नीति" : "Privacy policy"}</Link>
          </p>
          <p className="mt-3">
            <Link href="/admin">
              {adminLink}
            </Link>
          </p>
        </div>
      </div>
      <div className="site-footer-base py-4 text-center text-sm">
        © {lang === "ne" ? String(new Date().getFullYear()).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]) : new Date().getFullYear()} {lang === "ne" ? SITE_NAME_NE : SITE_NAME}. {rights}.
      </div>
    </footer>
  );
}

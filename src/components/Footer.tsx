import Link from "next/link";
import { Logo } from "./Logo";
import { SITE_NAME } from "@/lib/site";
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
    <footer className="mt-16 border-t border-line bg-[#efe6d6]">
      <div className="shell grid gap-8 py-10 md:grid-cols-[1.2fr_1fr]">
        <div>
          <Logo compact />
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted">{disclaimer}</p>
        </div>
        <div className="text-sm leading-7">
          <p className="font-semibold text-indigo">{contact}</p>
          <p>{profile.astrologer_name}</p>
          {profile.phone ? <p>{profile.phone}</p> : null}
          {profile.email ? <p>{profile.email}</p> : null}
          {address ? <p>{address}</p> : null}
          <p className="mt-3">
            <Link href="/admin" className="text-indigo">
              {adminLink}
            </Link>
          </p>
        </div>
      </div>
      <div className="border-t border-line/80 py-4 text-center text-sm text-muted">
        © {new Date().getFullYear()} {SITE_NAME}. {rights}.
      </div>
    </footer>
  );
}

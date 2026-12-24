import Link from "next/link";
import { t } from "@/lib/i18n";
import type { publicPandit } from "@/lib/pandits";
import type { Lang } from "@/lib/site";

export function PanditCard({
  profile,
  lang,
  action,
}: {
  profile: ReturnType<typeof publicPandit>;
  lang: Lang;
  action?: React.ReactNode;
}) {
  const bio = lang === "ne" ? profile.bio_ne : profile.bio_en;
  const modes = [
    profile.offers_in_person ? t(lang, "modeInPerson") : "",
    profile.offers_virtual ? t(lang, "modeVirtual") : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="card p-5">
      <div className="flex gap-4">
        {profile.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.photo_url} alt="" className="h-16 w-16 rounded-full object-cover" />
        ) : (
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#efe6d6] font-serif text-2xl text-indigo"
            aria-label={t(lang, "photoPlaceholder")}
          >
            {profile.name.slice(0, 1)}
          </div>
        )}
        <div>
          <h2 className="font-serif text-2xl text-indigo">{profile.name}</h2>
          <p className="text-sm text-muted">
            {profile.city}, {profile.country}
          </p>
          {profile.featured ? <p className="mt-1 text-sm font-semibold text-gold">{t(lang, "featured")}</p> : null}
          {profile.is_sample ? <p className="mt-1 text-sm text-gold">{t(lang, "samplePandit")}</p> : null}
        </div>
      </div>
      <p className="mt-3 leading-7">{bio}</p>
      <dl className="mt-3 grid gap-1 text-sm">
        <div>
          <dt className="inline font-semibold">{t(lang, "ritualsOffered")}: </dt>
          <dd className="inline">{profile.rituals}</dd>
        </div>
        <div>
          <dt className="inline font-semibold">{t(lang, "languagesLabel")}: </dt>
          <dd className="inline">{profile.languages}</dd>
        </div>
        <div>
          <dt className="inline font-semibold">{t(lang, "experience")}: </dt>
          <dd className="inline">
            {profile.experience_years} {t(lang, "years")}
          </dd>
        </div>
        <div>
          <dt className="inline font-semibold">{t(lang, "offers")}: </dt>
          <dd className="inline">{modes}</dd>
        </div>
        {profile.offers_in_person && profile.address ? (
          <div>
            <dt className="inline font-semibold">{t(lang, "addressVisit")}: </dt>
            <dd className="inline">{profile.address}</dd>
          </div>
        ) : null}
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        {action}
        <Link className="btn btn-ghost" href={`/pandits/book?pandit=${encodeURIComponent(profile.id)}`}>
          {t(lang, "bookPandit")}
        </Link>
      </div>
    </article>
  );
}

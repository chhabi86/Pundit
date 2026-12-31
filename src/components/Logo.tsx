import { brandName, type Lang } from "@/lib/site";

export function Logo({ compact = false, lang = "en" }: { compact?: boolean; lang?: Lang }) {
  const name = brandName(lang);
  const size = compact ? 36 : 42;
  return (
    <span className="brand-lockup inline-flex min-w-0 items-center gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand-mark.svg"
        width={size}
        height={size}
        alt=""
        aria-hidden="true"
        className="brand-mark shrink-0"
      />
      <span className="brand-title font-serif tracking-tight text-indigo">{name}</span>
    </span>
  );
}

import { SITE_NAME, SITE_NAME_NE, type Lang } from "@/lib/site";

export function Logo({ compact = false, lang = "en" }: { compact?: boolean; lang?: Lang }) {
  const name = lang === "ne" ? SITE_NAME_NE : SITE_NAME;
  return (
    <span className="brand-lockup inline-flex min-w-0 items-center gap-2">
      <svg width={compact ? 32 : 38} height={compact ? 32 : 38} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
        <circle cx="24" cy="24" r="22" fill="#1b2744" />
        <circle cx="24" cy="24" r="16" fill="none" stroke="#c4a15a" strokeWidth="1.4" />
        <circle cx="24" cy="24" r="9" fill="none" stroke="#c4a15a" strokeWidth="1.2" />
        <path d="M24 8v6M24 34v6M8 24h6M34 24h6M13 13l4 4M31 31l4 4M35 13l-4 4M17 31l-4 4" stroke="#c4a15a" strokeWidth="1.2" />
        <circle cx="24" cy="24" r="2.4" fill="#c4a15a" />
      </svg>
      <span className="brand-title font-serif tracking-tight text-indigo">{name}</span>
    </span>
  );
}

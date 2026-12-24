import { SITE_NAME } from "@/lib/site";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={compact ? 32 : 38} height={compact ? 32 : 38} viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#1b2744" />
        <circle cx="24" cy="24" r="16" fill="none" stroke="#c4a15a" strokeWidth="1.4" />
        <circle cx="24" cy="24" r="9" fill="none" stroke="#c4a15a" strokeWidth="1.2" />
        <path d="M24 8v6M24 34v6M8 24h6M34 24h6M13 13l4 4M31 31l4 4M35 13l-4 4M17 31l-4 4" stroke="#c4a15a" strokeWidth="1.2" />
        <circle cx="24" cy="24" r="2.4" fill="#c4a15a" />
      </svg>
      <span className="truncate font-serif text-[1.35rem] tracking-tight text-indigo">{SITE_NAME}</span>
    </span>
  );
}

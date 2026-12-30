import type { ReactNode } from "react";

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "held" | "ok" }) {
  const extra = tone === "held" ? " ds-badge-held" : tone === "ok" ? " ds-badge-ok" : "";
  return <span className={`ds-badge${extra}`}>{children}</span>;
}

import type { ReactNode } from "react";

export function Accordion({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="ds-accordion">
      <summary>{title}</summary>
      <p>{children}</p>
    </details>
  );
}

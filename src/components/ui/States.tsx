import type { ReactNode } from "react";

export function Skeleton({ label = "Loading" }: { label?: string }) {
  return <span className="ds-skeleton" role="status" aria-label={label} />;
}

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="ds-empty">
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}

export function ErrorState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="ds-error-state" role="alert">
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}

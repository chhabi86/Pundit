"use client";

import { useEffect, useRef } from "react";

export function PatroKeys({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    function onKey(event: KeyboardEvent) {
      const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];
      if (!keys.includes(event.key)) return;
      const links = [...(root?.querySelectorAll<HTMLAnchorElement>("a.patro-cell") ?? [])];
      const index = links.findIndex((link) => link === document.activeElement);
      if (index < 0) return;
      event.preventDefault();
      const next =
        event.key === "ArrowLeft" ? index - 1
        : event.key === "ArrowRight" ? index + 1
        : event.key === "ArrowUp" ? index - 7
        : event.key === "ArrowDown" ? index + 7
        : event.key === "Home" ? 0
        : links.length - 1;
      links[Math.max(0, Math.min(links.length - 1, next))]?.focus();
    }
    root.addEventListener("keydown", onKey);
    return () => root.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div ref={ref} className="patro-keys">
      {children}
    </div>
  );
}

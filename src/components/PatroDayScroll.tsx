"use client";

import { useEffect } from "react";

export function PatroDayScroll({ day }: { day: string }) {
  useEffect(() => {
    if (!window.matchMedia("(max-width: 720px)").matches) return;
    const panel = document.getElementById("patro-day-details");
    panel?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [day]);
  return null;
}

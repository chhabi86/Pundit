"use client";

import { useEffect } from "react";

function setHeaderOffset() {
  const header = document.querySelector(".site-header");
  const height = header instanceof HTMLElement ? Math.ceil(header.getBoundingClientRect().height) : 0;
  document.documentElement.style.setProperty("--site-header-height", `${height}px`);
}

export function PatroDayScroll({ day }: { day: string }) {
  useEffect(() => {
    setHeaderOffset();
    const onResize = () => setHeaderOffset();
    window.addEventListener("resize", onResize);
    if (window.location.hash === "#patro-day-details" && window.matchMedia("(max-width: 720px)").matches) {
      document.getElementById("patro-day-details")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return () => window.removeEventListener("resize", onResize);
  }, [day]);
  return null;
}

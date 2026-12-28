import React from "react";
import Link from "next/link";
import type { Lang } from "@/lib/site";

export function LaganNote({ lang, day }: { lang: Lang; day?: string }) {
  const ne = lang === "ne";
  const href = day ? `/lagan?day=${day}` : "/lagan";
  return (
    <p className="patro-lagan-status">
      <Link href={href}>{ne ? "लगन र साइत हेर्नुहोस्" : "See Lagan & Sait"}</Link>
    </p>
  );
}

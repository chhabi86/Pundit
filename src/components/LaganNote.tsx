import React from "react";
import Link from "next/link";
import type { Lang } from "@/lib/site";

export function LaganNote({ lang }: { lang: Lang }) {
  const ne = lang === "ne";
  return (
    <p className="patro-lagan-status">
      <Link href="/lagan">{ne ? "लगन र साइत हेर्नुहोस्" : "See Lagan & Sait"}</Link>
    </p>
  );
}

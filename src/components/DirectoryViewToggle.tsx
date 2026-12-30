"use client";

import { mapCopy } from "@/lib/maps";
import type { Lang } from "@/lib/site";

export function DirectoryViewToggle({
  lang,
  view,
  onChange,
}: {
  lang: Lang;
  view: "list" | "map";
  onChange: (view: "list" | "map") => void;
}) {
  const copy = mapCopy(lang);
  return (
    <div className="directory-view-toggle" role="group" aria-label={`${copy.list} / ${copy.map}`}>
      <button className={view === "list" ? "btn btn-primary" : "btn btn-ghost"} type="button" aria-pressed={view === "list"} onClick={() => onChange("list")}>
        {copy.list}
      </button>
      <button className={view === "map" ? "btn btn-primary" : "btn btn-ghost"} type="button" aria-pressed={view === "map"} onClick={() => onChange("map")}>
        {copy.map}
      </button>
    </div>
  );
}

export function readDirectoryView(): "list" | "map" {
  if (typeof window === "undefined") return "list";
  return new URLSearchParams(window.location.search).get("view") === "map" ? "map" : "list";
}

export function writeDirectoryView(view: "list" | "map") {
  const url = new URL(window.location.href);
  if (view === "map") url.searchParams.set("view", "map");
  else url.searchParams.delete("view");
  window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
}

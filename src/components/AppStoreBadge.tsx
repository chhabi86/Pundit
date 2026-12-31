"use client";

import { useEffect, useState } from "react";

export const APP_STORE_URL = "https://apps.apple.com/app/id6854829125";

export function AppStoreBadge({ label, alt }: { label: string; alt: string }) {
  const [newTab, setNewTab] = useState(true);

  useEffect(() => {
    const appleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    setNewTab(!appleMobile);
  }, []);

  return (
    <div className="app-store-cta">
      <p className="app-store-label">{label}</p>
      <a
        className="app-store-badge"
        href={APP_STORE_URL}
        target={newTab ? "_blank" : undefined}
        rel={newTab ? "noopener noreferrer" : undefined}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/download-on-the-app-store.svg" width={150} height={50} alt={alt} />
      </a>
    </div>
  );
}

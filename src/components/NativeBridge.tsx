"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { RASHIS } from "@/lib/rashis";
import type { Lang } from "@/lib/site";

type CapacitorPlugin = Record<string, (...args: unknown[]) => Promise<unknown>>;

type CapacitorGlobal = {
  isNativePlatform?: () => boolean;
  Plugins?: Record<string, CapacitorPlugin>;
};

function capacitor(): CapacitorGlobal | null {
  const value = (window as Window & { Capacitor?: CapacitorGlobal }).Capacitor;
  return value?.isNativePlatform?.() ? value : null;
}

async function plugin(name: string, method: string, options?: unknown) {
  const cap = capacitor();
  const target = cap?.Plugins?.[name];
  if (!target?.[method]) return null;
  return target[method](options);
}

export function NativeBridge({ lang }: { lang: Lang }) {
  const pathname = usePathname();
  useEffect(() => {
    const cap = capacitor();
    if (!cap) return;
    const bridge = cap as CapacitorGlobal & {
      Plugins?: Record<string, { addListener?: (event: string, cb: (info: { url?: string; notification?: { extra?: { path?: string } } }) => void) => void }>;
    };
    bridge.Plugins?.App?.addListener?.("appUrlOpen", (info) => {
      if (!info.url) return;
      try {
        const next = new URL(info.url);
        if (next.hostname === "mandavpanchang.com" || next.hostname === "www.mandavpanchang.com") {
          window.location.href = next.pathname + next.search + next.hash;
        }
      } catch {
        /* ignore malformed links */
      }
    });
    bridge.Plugins?.LocalNotifications?.addListener?.("localNotificationActionPerformed", (info) => {
      const path = info.notification?.extra?.path;
      if (path) window.location.href = path;
    });
    const ne = lang === "ne";
    document.documentElement.dataset.mandavApp = "1";

    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement | null)?.closest("a");
      const href = link?.getAttribute("href") ?? "";
      if (/^(tel:|mailto:|sms:|geo:|maps:)/i.test(href) || /maps\.google\.|google\.com\/maps/i.test(href)) {
        event.preventDefault();
        window.location.href = href;
      }
    };
    document.addEventListener("click", onClick);

    let startY = 0;
    const onTouchStart = (event: TouchEvent) => {
      startY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchEnd = (event: TouchEvent) => {
      const endY = event.changedTouches[0]?.clientY ?? 0;
      if (window.scrollY <= 0 && endY - startY > 90) window.location.reload();
    };
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchend", onTouchEnd);

    const path = pathname || window.location.pathname;
    if ((path === "/patro" || path === "/lagan" || path.startsWith("/patro") || path.startsWith("/lagan")) && !sessionStorage.getItem("mandav-located")) {
      sessionStorage.setItem("mandav-located", "1");
      void (async () => {
        await plugin("Geolocation", "requestPermissions");
        const position = (await plugin("Geolocation", "getCurrentPosition", { enableHighAccuracy: false, timeout: 12000 })) as
          | { coords?: { latitude: number; longitude: number } }
          | null;
        if (!position?.coords) return;
        const response = await fetch("/api/place/nearest", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(position.coords),
        });
        if (response.ok) window.location.reload();
      })();
    }

    if (path === "/patro" || path.startsWith("/rashifal")) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "native-share";
      button.textContent = ne ? "साझा गर्नुहोस्" : "Share";
      button.addEventListener("click", () => {
        void plugin("Share", "share", {
          title: document.title,
          url: window.location.href,
          dialogTitle: ne ? "साझा गर्नुहोस्" : "Share",
        });
      });
      document.body.appendChild(button);
    }

    if (path.startsWith("/rashifal") && !document.getElementById("native-reminder")) {
      const panel = document.createElement("form");
      panel.id = "native-reminder";
      panel.className = "native-reminder card";
      panel.innerHTML = `
        <strong>${ne ? "दैनिक राशिफल सूचना" : "Daily rashifal reminder"}</strong>
        <label>${ne ? "राशि" : "Rashi"}
          <select name="rashi">${RASHIS.map((rashi) => `<option value="${rashi.id}">${ne ? rashi.ne : `${rashi.roman} · ${rashi.en}`}</option>`).join("")}</select>
        </label>
        <label>${ne ? "समय" : "Time"}
          <input name="time" type="time" value="07:00" />
        </label>
        <button type="submit">${ne ? "सूचना राख्नुहोस्" : "Save reminder"}</button>
      `;
      panel.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(panel);
        const rashi = String(data.get("rashi") || "mesh");
        const time = String(data.get("time") || "07:00");
        const [hour, minute] = time.split(":").map(Number);
        const chosen = RASHIS.find((item) => item.id === rashi);
        void (async () => {
          await plugin("LocalNotifications", "requestPermissions");
          await plugin("LocalNotifications", "cancel", { notifications: [{ id: 71 }] });
          await plugin("LocalNotifications", "schedule", {
            notifications: [
              {
                id: 71,
                title: ne ? "आजको राशिफल" : "Today's rashifal",
                body: ne ? `${chosen?.ne ?? ""} राशिफल हेर्नुहोस्।` : `Open today's ${chosen?.en ?? "rashifal"} reading.`,
                schedule: { on: { hour, minute }, allowWhileIdle: true },
                extra: { path: `/rashifal#${rashi}` },
              },
            ],
          });
          await plugin("Preferences", "set", { key: "rashifal-reminder", value: JSON.stringify({ rashi, time }) });
        })();
      });
      document.querySelector("main")?.prepend(panel);
    }

    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchend", onTouchEnd);
      document.querySelector(".native-share")?.remove();
      document.getElementById("native-reminder")?.remove();
    };
  }, [lang, pathname]);

  return null;
}

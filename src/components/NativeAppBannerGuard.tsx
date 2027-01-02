"use client";

import { useEffect } from "react";
import { isNativeAppUserAgent } from "@/lib/native-app";

export function NativeAppBannerGuard() {
  useEffect(() => {
    const capacitor = (window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    const inApp = isNativeAppUserAgent(navigator.userAgent) || Boolean(capacitor?.isNativePlatform?.());
    if (!inApp) return;
    document.querySelector('meta[name="apple-itunes-app"]')?.remove();
  }, []);
  return null;
}

import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.mandavpanchang.app",
  appName: "Mandav Panchang",
  webDir: "www",
  server: {
    url: "https://mandavpanchang.com",
    cleartext: false,
    errorPath: "offline.html",
    allowNavigation: ["mandavpanchang.com", "*.mandavpanchang.com"],
  },
  ios: {
    contentInset: "automatic",
    appendUserAgent: "MandavPanchangApp/1.0.0",
  },
  android: {
    appendUserAgent: "MandavPanchangApp/1.0.0",
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: "#1b2744",
      showSpinner: false,
    },
    LocalNotifications: {
      smallIcon: "ic_stat_mandav",
      iconColor: "#9b1c31",
    },
  },
};

export default config;

import type { Metadata } from "next";
import { headers } from "next/headers";
import { Cormorant_Garamond, Noto_Sans_Devanagari, Source_Sans_3 } from "next/font/google";
import { getLang } from "@/lib/lang";
import { isNativeAppUserAgent } from "@/lib/native-app";
import { NativeAppBannerGuard } from "@/components/NativeAppBannerGuard";
import { brandName, pageCopy, websiteJsonLd } from "@/lib/seo";
import { isDevSite } from "@/lib/deployment";
import { ensureDevSeed } from "@/lib/dev-seed";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const sans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-sans",
});

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif",
});

const nepali = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-ne",
});

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const home = pageCopy("/", lang);
  const dev = await isDevSite();
  return {
    robots: dev ? { index: false, follow: false } : undefined,
    metadataBase: new URL(SITE_URL),
    title: {
      default: home.title,
      template: "%s",
    },
    description: home.description,
    applicationName: SITE_NAME,
    openGraph: {
      siteName: brandName(lang),
      title: home.title,
      description: home.description,
      locale: lang === "hi" ? "hi_IN" : lang === "ne" ? "ne_NP" : "en_US",
      type: "website",
    },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang();
  const inNativeApp = isNativeAppUserAgent((await headers()).get("user-agent"));
  await ensureDevSeed().catch(() => undefined);
  return (
    <html lang={lang} data-scroll-behavior="smooth">
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd()) }} />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        {inNativeApp ? null : <meta name="apple-itunes-app" content="app-id=6854829125" />}
      </head>
      <body className={`${sans.variable} ${serif.variable} ${nepali.variable} antialiased`}>
        {(await isDevSite()) ? <p className="dev-banner">DEV / TEST SITE</p> : null}
        <NativeAppBannerGuard />
        {children}
      </body>
    </html>
  );
}

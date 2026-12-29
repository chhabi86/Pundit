import type { Metadata } from "next";
import { Cormorant_Garamond, Noto_Sans_Devanagari, Source_Sans_3 } from "next/font/google";
import { getLang } from "@/lib/lang";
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} · Vedic astrology by Chhabi Sharma`,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "MandavPanchang connects visitors with a local Jyotish or pandit, shows nearby Hindu temples, and publishes the Nepali patro and daily rashifal. Ask a question or book an in-person or online visit.",
  applicationName: SITE_NAME,
  openGraph: {
    siteName: SITE_NAME,
    title: SITE_NAME,
  },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang();
  return (
    <html lang={lang} data-scroll-behavior="smooth">
      <head>
        <meta property="og:title" content={SITE_NAME} />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </head>
      <body className={`${sans.variable} ${serif.variable} ${nepali.variable} antialiased`}>{children}</body>
    </html>
  );
}

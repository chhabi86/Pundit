import type { Metadata } from "next";
import { Cormorant_Garamond, Noto_Sans_Devanagari, Source_Sans_3 } from "next/font/google";
import { getLang } from "@/lib/lang";
import { SITE_NAME } from "@/lib/site";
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
  title: {
    default: `${SITE_NAME} · Vedic astrology by Chhabi Sharma`,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "BajgainJotish is the Vedic astrology practice of Chhabi Sharma. Ask a question, book a kundli reading, and read the daily rashifal.",
  applicationName: SITE_NAME,
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang();
  return (
    <html lang={lang}>
      <head>
        <meta property="og:title" content="BajgainJotish" />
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

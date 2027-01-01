import type { MetadataRoute } from "next";
import { isDevSite } from "@/lib/deployment";
import { listApprovedPaths } from "@/lib/directory-listings";
import { pageUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (await isDevSite()) return [];
  const paths = ["/", "/patro", "/lagan", "/festivals", "/ekadashi", "/about", "/privacy", "/terms", "/services", "/rashifal", "/kundli", "/matching", "/jyotish", "/jyotish/join", "/pandits", "/pandits/book", "/pandits/join", "/temples", "/register", "/register/pandit", "/register/jyotish", "/register/temple", "/ask", "/book", "/contact"];
  const profiles = await listApprovedPaths().catch(() => []);
  return [...paths, ...profiles].flatMap((path) =>
    (["en", "ne", "hi"] as const).map((lang) => ({
      url: lang === "en" ? pageUrl(path) : `${pageUrl(path)}${pageUrl(path).includes("?") ? "&" : "?"}lang=${lang}`,
      changeFrequency: path === "/rashifal" ? ("daily" as const) : ("weekly" as const),
      priority: path === "/" ? 1 : 0.7,
      alternates: {
        languages: {
          en: pageUrl(path),
          ne: `${pageUrl(path)}${pageUrl(path).includes("?") ? "&" : "?"}lang=ne`,
          hi: `${pageUrl(path)}${pageUrl(path).includes("?") ? "&" : "?"}lang=hi`,
        },
      },
    })),
  );
}

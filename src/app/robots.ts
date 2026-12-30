import type { MetadataRoute } from "next";
import { isDevSite } from "@/lib/deployment";

export default async function robots(): Promise<MetadataRoute.Robots> {
  if (await isDevSite()) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: "https://mandavpanchang.com/sitemap.xml",
  };
}

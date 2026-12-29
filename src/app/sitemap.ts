import type { MetadataRoute } from "next";
import { listApprovedPaths } from "@/lib/directory-listings";
import { pageUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ["/", "/patro", "/lagan", "/festivals", "/ekadashi", "/about", "/privacy", "/services", "/rashifal", "/kundli", "/matching", "/jyotish", "/jyotish/join", "/pandits", "/pandits/book", "/pandits/join", "/temples", "/register", "/register/pandit", "/register/jyotish", "/register/temple", "/ask", "/book", "/contact"];
  const profiles = await listApprovedPaths().catch(() => []);
  return [...paths, ...profiles].map((path) => ({
    url: pageUrl(path),
    changeFrequency: path === "/rashifal" ? "daily" : "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));
}

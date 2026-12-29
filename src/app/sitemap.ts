import type { MetadataRoute } from "next";
import { pageUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/patro", "/lagan", "/festivals", "/about", "/services", "/rashifal", "/kundli", "/matching", "/jyotish", "/jyotish/join", "/pandits", "/pandits/book", "/pandits/join", "/temples", "/ask", "/book", "/contact"];
  return paths.map((path) => ({
    url: pageUrl(path),
    changeFrequency: path === "/rashifal" ? "daily" : "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));
}

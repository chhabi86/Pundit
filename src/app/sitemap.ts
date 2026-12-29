import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/patro", "/lagan", "/about", "/services", "/rashifal", "/kundli", "/matching", "/jyotish", "/jyotish/join", "/pandits", "/pandits/book", "/pandits/join", "/temples", "/ask", "/book", "/contact"];
  return paths.map((path) => ({
    url: path || "/",
    changeFrequency: path === "/rashifal" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}

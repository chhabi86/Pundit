import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/about", "/services", "/rashifal", "/ask", "/book", "/contact"];
  return paths.map((path) => ({
    url: path || "/",
    changeFrequency: path === "/rashifal" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}

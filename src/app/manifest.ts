import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mandav Panchang",
    short_name: "Mandav",
    description: "Nepali Patro, Rashifal, Lagan, and Kundli.",
    start_url: "/",
    display: "standalone",
    background_color: "#fff8ee",
    theme_color: "#1C2541",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}

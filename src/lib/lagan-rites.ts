import type { Lang } from "@/lib/site";

export const LAGAN_RITES = ["bibaha", "bratabandha", "griha", "pasni", "chuda"] as const;
export type LaganRite = (typeof LAGAN_RITES)[number];

export function riteName(rite: LaganRite | "all", lang: Lang) {
  const hi = lang === "hi";
  const ne = lang === "ne";
  if (rite === "bibaha") return hi ? "विवाह" : ne ? "विवाह" : "Vivah";
  if (rite === "bratabandha") return hi ? "व्रतबंध" : ne ? "व्रतबन्ध" : "Bratabandha";
  if (rite === "griha") return hi ? "गृह प्रवेश" : ne ? "गृहप्रवेश" : "Griha Pravesh";
  if (rite === "pasni") return hi ? "अन्नप्राशन" : ne ? "पास्नी" : "Pasni";
  if (rite === "chuda") return hi ? "चूड़ाकर्म" : ne ? "चूडाकर्म" : "Chudakarma";
  return hi ? "सभी साइत" : ne ? "सबै साइत" : "All ceremonies";
}

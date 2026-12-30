export const PALETTE = {
  midnight: "#1C2541",
  maroon: "#861F36",
  gold: "#B89552",
  ivory: "#FAF7F0",
  porcelain: "#FFFFFF",
  charcoal: "#292D32",
} as const;

function channel(value: number) {
  const scaled = value / 255;
  return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string) {
  const raw = hex.replace("#", "");
  const r = channel(Number.parseInt(raw.slice(0, 2), 16));
  const g = channel(Number.parseInt(raw.slice(2, 4), 16));
  const b = channel(Number.parseInt(raw.slice(4, 6), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foreground: string, background: string) {
  const left = luminance(foreground);
  const right = luminance(background);
  const lighter = Math.max(left, right);
  const darker = Math.min(left, right);
  return (lighter + 0.05) / (darker + 0.05);
}

export const CONTRAST_PAIRS = [
  ["Charcoal text", PALETTE.charcoal, "Warm ivory", PALETTE.ivory, "Body text"],
  ["Charcoal text", PALETTE.charcoal, "Porcelain", PALETTE.porcelain, "Body text"],
  ["Midnight text", PALETTE.midnight, "Warm ivory", PALETTE.ivory, "Headings"],
  ["Midnight text", PALETTE.midnight, "Porcelain", PALETTE.porcelain, "Headings"],
  ["Porcelain text", PALETTE.porcelain, "Midnight", PALETTE.midnight, "Primary button"],
  ["Porcelain text", PALETTE.porcelain, "Maroon", PALETTE.maroon, "Secondary button"],
  ["Maroon text", PALETTE.maroon, "Warm ivory", PALETTE.ivory, "Links and errors"],
  ["Maroon text", PALETTE.maroon, "Porcelain", PALETTE.porcelain, "Links and errors"],
  ["Gold text", PALETTE.gold, "Warm ivory", PALETTE.ivory, "Do not use gold for small text"],
  ["Gold text", PALETTE.gold, "Porcelain", PALETTE.porcelain, "Do not use gold for small text"],
  ["Charcoal text", PALETTE.charcoal, "Antique gold", PALETTE.gold, "Text on gold"],
  ["Porcelain text", PALETTE.porcelain, "Antique gold", PALETTE.gold, "Text on gold"],
  ["Midnight text", PALETTE.midnight, "Antique gold", PALETTE.gold, "Text on gold"],
] as const;

export function contrastRows() {
  return CONTRAST_PAIRS.map(([fgName, fg, bgName, bg, use]) => {
    const ratio = contrastRatio(fg, bg);
    return {
      pair: `${fgName} on ${bgName}`,
      foreground: fg,
      background: bg,
      ratio: Math.round(ratio * 100) / 100,
      aaNormal: ratio >= 4.5,
      aaLarge: ratio >= 3,
      use,
    };
  });
}

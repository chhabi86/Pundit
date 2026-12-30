import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { contrastRows } from "../src/lib/contrast";
import { hi } from "../src/lib/i18n-hi";
import { messages } from "../src/lib/i18n";

async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full);
  }
  return files;
}

async function main() {
  const en = messages("en");
  const ne = messages("ne");
  const keys = Object.keys(en).sort();
  const missingHi = keys.filter((key) => !hi[key as keyof typeof hi]);
  const files = await walk("src");
  const inline: string[] = [];
  for (const file of files) {
    const text = await readFile(file, "utf8");
    if (file.endsWith("i18n.ts") || file.endsWith("i18n-hi.ts")) continue;
    if (/lang === "hi"|lang === "ne"|copy\(lang|tx\(/.test(text)) inline.push(file);
  }

  const inventory = [
    "# Phase 1 string inventory",
    "",
    "This inventory lists the user-facing strings that exist today. Phase 1 does not move them. Later phases centralize the inline copy.",
    "",
    `Central dictionary keys: ${keys.length}.`,
    `Hindi keys missing: ${missingHi.length === 0 ? "none" : missingHi.join(", ")}.`,
    "",
    "## Central keys",
    "",
    "| Key | English | Nepali | Hindi |",
    "| --- | --- | --- | --- |",
    ...keys.map((key) => `| \`${key}\` | ${cell(en[key as keyof typeof en])} | ${cell(ne[key as keyof typeof ne])} | ${cell(hi[key as keyof typeof hi])} |`),
    "",
    "## Files with inline language strings",
    "",
    "These files still choose English, Nepali, or Hindi in the page or component instead of only using the central dictionary.",
    "",
    ...inline.sort().map((file) => `- \`${file}\``),
    "",
    "## Other copy sources",
    "",
    "- `src/lib/seo.ts` page titles and descriptions",
    "- `src/lib/registration-mail.ts` registration emails",
    "- `src/lib/owner-copy.ts` provider owner-edit labels",
    "- `src/lib/api-messages.ts` API error messages",
    "- `src/lib/directory-options.ts` ritual and service labels",
    "",
  ].join("\n");

  const contrast = [
    "# Phase 1 contrast results",
    "",
    "Ratios use WCAG relative luminance. AA normal text needs 4.5:1. AA large text needs 3:1.",
    "",
    "| Pair | Foreground | Background | Ratio | AA normal | AA large | Use |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    ...contrastRows().map((row) => `| ${row.pair} | ${row.foreground} | ${row.background} | ${row.ratio.toFixed(2)}:1 | ${row.aaNormal ? "Pass" : "Fail"} | ${row.aaLarge ? "Pass" : "Fail"} | ${row.use} |`),
    "",
    "Antique gold fails AA for small text on ivory and porcelain. Use it for borders and accents, and put charcoal or midnight text on gold surfaces.",
    "",
  ].join("\n");

  await writeFile("docs/modernization/phase-1-string-inventory.md", inventory);
  await writeFile("docs/modernization/phase-1-contrast.md", contrast);
  console.log(`Inventory keys: ${keys.length}; inline files: ${inline.length}`);
}

function cell(value: string) {
  return value.replace(/\|/g, "\\|").replace(/\n/g, " ");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { contrastRatio, contrastRows, PALETTE } from "../src/lib/contrast";
import { isDevHost } from "../src/lib/deployment";

test("design tokens keep the approved palette and the legacy aliases", async () => {
  const tokens = await readFile("src/styles/tokens.css", "utf8");
  for (const hex of Object.values(PALETTE)) assert.match(tokens, new RegExp(hex, "i"));
  assert.match(tokens, /--mp-max-width:\s*1280px/);
  assert.match(tokens, /--indigo:\s*#1e2952/);
  assert.match(tokens, /--paper:\s*#fff6ea/);
  const globals = await readFile("src/app/globals.css", "utf8");
  assert.match(globals, /tokens\.css/);
  assert.match(globals, /width:\s*min\(1120px/);
});

test("contrast rows mark gold-on-ivory as a failure for normal text", () => {
  const gold = contrastRows().find((row) => row.pair === "Gold text on Warm ivory");
  assert.ok(gold);
  assert.equal(gold?.aaNormal, false);
  assert.ok(contrastRatio(PALETTE.charcoal, PALETTE.ivory) >= 4.5);
  assert.ok(contrastRatio(PALETTE.porcelain, PALETTE.midnight) >= 4.5);
});

test("the design catalog is limited to the dev host or local preview", async () => {
  assert.equal(isDevHost("bajgain-jotish-dev.apps.grok.bot"), true);
  assert.equal(isDevHost("mandavpanchang.com"), false);
  const page = await readFile("src/app/dev/design-system/page.tsx", "utf8");
  assert.match(page, /designCatalogAllowed/);
  assert.match(page, /notFound/);
  assert.match(page, /index: false/);
});

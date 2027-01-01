import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

test("report forms stack labels above bordered controls and confirm inside the page", () => {
  const report = readFileSync(new URL("../src/components/ContentReport.tsx", import.meta.url), "utf8");
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const chat = readFileSync(new URL("../src/components/ChatDock.tsx", import.meta.url), "utf8");
  const safety = readFileSync(new URL("../src/components/ProviderSafety.tsx", import.meta.url), "utf8");
  const dashboard = readFileSync(new URL("../src/components/ProviderDashboard.tsx", import.meta.url), "utf8");
  assert.match(report, /scrollIntoView/);
  assert.match(report, /Thanks, we'll review within 24 hours/);
  assert.match(report, /<span>\{tx\("Reason"/);
  assert.match(css, /\.content-report label \{ display: grid/);
  assert.match(css, /\.content-report textarea \{ min-height: 4\.5rem/);
  assert.doesNotMatch(chat, /window\.confirm/);
  assert.doesNotMatch(dashboard, /window\.confirm/);
  assert.match(chat, /inline-confirm/);
  assert.match(safety, /inline-confirm/);
  assert.match(dashboard, /inline-confirm/);
});

import { mkdir, writeFile } from "node:fs/promises";
import { collectCalculationSnapshots } from "./calculation-snapshot";

async function main() {
  const snapshot = collectCalculationSnapshots();
  await mkdir("scripts/fixtures", { recursive: true });
  await writeFile("scripts/fixtures/calculation-snapshots.json", `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log("Wrote scripts/fixtures/calculation-snapshots.json");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

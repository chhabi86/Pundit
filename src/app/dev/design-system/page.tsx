import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogClient } from "@/components/ui/CatalogClient";
import { contrastRows, PALETTE } from "@/lib/contrast";
import { designCatalogAllowed } from "@/lib/design-catalog";
import "@/styles/primitives.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Design system catalog" },
  robots: { index: false, follow: false },
};

export default async function DesignSystemPage() {
  if (!(await designCatalogAllowed())) notFound();
  const rows = contrastRows();
  return (
    <div className="ds-page">
      <div className="ds-shell">
        <p className="ds-lead">Dev catalog. Public pages are unchanged in Phase 1.</p>
        <h1>Design system</h1>
        <p className="ds-lead">Tokens, type, and the core primitives. नेपाली and हिन्दी labels use the same scale.</p>

        <h2>Palette</h2>
        <div className="ds-grid ds-grid-3">
          {Object.entries(PALETTE).map(([name, hex]) => (
            <div className="ds-swatch" key={name}>
              <span style={{ background: hex }} />
              <strong>{name}</strong>
              <span>{hex}</span>
            </div>
          ))}
        </div>

        <h2>Type</h2>
        <p style={{ fontFamily: "var(--mp-font-heading)", fontSize: "var(--mp-home-h1)", color: "var(--mp-midnight)", margin: 0 }}>Home heading</p>
        <p style={{ fontFamily: "var(--mp-font-heading)", fontSize: "var(--mp-page-h1)", color: "var(--mp-midnight)" }}>Page heading</p>
        <p style={{ fontFamily: "var(--mp-font-heading)", fontSize: "var(--mp-h2)", color: "var(--mp-midnight)" }}>Section heading</p>
        <p>Body text at 16px. Label text sits slightly smaller.</p>
        <p lang="ne">नेपाली पाठ यही आकारमा देखिन्छ।</p>
        <p lang="hi">हिन्दी पाठ इसी आकार में दिखता है।</p>

        <h2>Contrast</h2>
        <div className="ds-table-wrap">
          <table className="ds-table">
            <thead>
              <tr><th>Pair</th><th>Ratio</th><th>AA normal text</th><th>Use</th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.pair}>
                  <td>{row.pair}</td>
                  <td>{row.ratio.toFixed(2)}:1</td>
                  <td>{row.aaNormal ? "Pass" : "Fail"}</td>
                  <td>{row.use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <CatalogClient />
      </div>
    </div>
  );
}

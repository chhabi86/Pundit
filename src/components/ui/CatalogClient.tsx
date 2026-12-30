"use client";

import { useRef, useState } from "react";
import { Accordion } from "./Accordion";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Card } from "./Card";
import { DataTable } from "./DataTable";
import { Field, FieldGroup } from "./Field";
import { Pagination } from "./Pagination";
import { EmptyState, ErrorState, Skeleton } from "./States";

export function CatalogClient() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState("one");
  const [toast, setToast] = useState(false);

  return (
    <>
      <h2>Buttons</h2>
      <div className="ds-grid ds-grid-2">
        <Button type="button">Primary</Button>
        <Button type="button" variant="secondary">Secondary</Button>
        <Button type="button" variant="ghost">Ghost</Button>
        <Button type="button" variant="danger">Danger</Button>
      </div>

      <h2>Cards, badges, and fields</h2>
      <Card>
        <div className="ds-grid">
          <div className="ds-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(8rem, max-content))" }}>
            <Badge>Pending</Badge>
            <Badge tone="held">Held</Badge>
            <Badge tone="ok">Approved</Badge>
          </div>
          <FieldGroup legend="Sample field group">
            <Field id="catalog-name" label="Name" hint="Required" />
            <Field id="catalog-email" label="Email" error="Enter an email address." />
          </FieldGroup>
        </div>
      </Card>

      <h2>Tabs and accordion</h2>
      <div className="ds-tabs" role="tablist" aria-label="Catalog tabs">
        <button className="ds-tab" type="button" role="tab" aria-selected={tab === "one"} onClick={() => setTab("one")}>First</button>
        <button className="ds-tab" type="button" role="tab" aria-selected={tab === "two"} onClick={() => setTab("two")}>Second</button>
      </div>
      <p>{tab === "one" ? "First panel" : "Second panel"}</p>
      <Accordion title="More detail">This accordion uses the shared border and type.</Accordion>

      <h2>Dialog and toast</h2>
      <div className="ds-grid ds-grid-2">
        <Button type="button" variant="ghost" onClick={() => dialog.current?.showModal()}>Open dialog</Button>
        <Button type="button" variant="ghost" onClick={() => setToast(true)}>Show toast</Button>
      </div>
      <dialog className="ds-dialog" ref={dialog}>
        <h3>Confirm</h3>
        <p>This dialog is part of the catalog only.</p>
        <Button type="button" onClick={() => dialog.current?.close()}>Close</Button>
      </dialog>
      {toast ? <div className="ds-toast" role="status">Saved.</div> : null}

      <h2>Loading, empty, and error</h2>
      <div className="ds-grid">
        <Skeleton />
        <EmptyState title="No results">Nothing matches this search.</EmptyState>
        <ErrorState title="Could not load">Try again.</ErrorState>
      </div>

      <h2>Pagination and table</h2>
      <Pagination page={1} pages={3} />
      <DataTable columns={["Item", "Status"]} rows={[["Registration", "Held"], ["Offering", "Pending"]]} />
    </>
  );
}

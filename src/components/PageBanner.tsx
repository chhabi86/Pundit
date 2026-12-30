export function PageBanner({ title, lead, leadMore }: { title: string; lead?: string; leadMore?: string }) {
  return (
    <header className="page-banner">
      <h1>{title}</h1>
      {lead ? <p>{lead}</p> : null}
      {leadMore ? <p>{leadMore}</p> : null}
    </header>
  );
}

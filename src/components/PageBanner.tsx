export function PageBanner({ title, lead }: { title: string; lead?: string }) {
  return (
    <header className="page-banner">
      <h1>{title}</h1>
      {lead ? <p>{lead}</p> : null}
    </header>
  );
}

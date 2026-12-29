export function ContactLink({ kind, value }: { kind: "email" | "phone"; value: string }) {
  if (!value) return <>—</>;
  const href = kind === "email" ? `mailto:${value}` : `tel:${value.replace(/[^\d+]/g, "")}`;
  return <a href={href}>{value}</a>;
}

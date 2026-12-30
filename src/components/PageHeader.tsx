import Link from "next/link";
import { headers } from "next/headers";
import { getLang } from "@/lib/lang";
import { breadcrumbsFor } from "@/lib/nav";

export async function PageHeader({
  title,
  lead,
  leadMore,
}: {
  title: string;
  lead?: string;
  leadMore?: string;
}) {
  const lang = await getLang();
  const path = (await headers()).get("x-mandav-path") || "/";
  const crumbs = breadcrumbsFor(path, lang);
  const crumbLabel = lang === "hi" ? "ब्रेडक्रम्ब" : lang === "ne" ? "ब्रेडक्रम्ब" : "Breadcrumb";

  return (
    <header className="page-banner page-header">
      <nav className="page-breadcrumb" aria-label={crumbLabel}>
        <ol>
          {crumbs.map((crumb, index) => {
            const last = index === crumbs.length - 1;
            return (
              <li key={`${crumb.href}-${crumb.label}`}>
                {last || (index === 1 && crumbs.length === 3) ? (
                  <span aria-current={last ? "page" : undefined}>{crumb.label}</span>
                ) : (
                  <Link href={crumb.href}>{crumb.label}</Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <h1>{title}</h1>
      {lead ? <p>{lead}</p> : null}
      {leadMore ? <p>{leadMore}</p> : null}
    </header>
  );
}

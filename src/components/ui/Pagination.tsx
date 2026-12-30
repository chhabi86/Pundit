import { Button } from "./Button";

export function Pagination({ page, pages }: { page: number; pages: number }) {
  return (
    <nav className="ds-pagination" aria-label="Pagination">
      <Button variant="ghost" type="button" disabled={page <= 1}>Previous</Button>
      <span>Page {page} of {pages}</span>
      <Button variant="ghost" type="button" disabled={page >= pages}>Next</Button>
    </nav>
  );
}

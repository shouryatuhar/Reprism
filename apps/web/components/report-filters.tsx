import Link from "next/link";
import { REPORT_STATUS_LABELS, SEVERITY_LABELS } from "@reprism/shared";
import { Button, Input } from "./ui";

export type Filters = { q?: string; status?: string; severity?: string; page?: string };

export function ReportFilters({ filters }: { filters: Filters }) {
  const selectClass = "rounded-lg border border-[var(--line)] bg-[var(--solid)] px-3 py-2 text-sm";
  return (
    <form className="flex flex-wrap items-end gap-2">
      <label className="text-sm">Title<Input name="q" defaultValue={filters.q} maxLength={160} placeholder="Search reports" /></label>
      <label className="grid gap-1 text-sm">Status
        <select name="status" defaultValue={filters.status || ""} className={selectClass}>
          <option value="">All statuses</option>
          {Object.entries(REPORT_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-sm">Severity
        <select name="severity" defaultValue={filters.severity || ""} className={selectClass}>
          <option value="">All severities</option>
          {Object.entries(SEVERITY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <Button type="submit" variant="ghost">Filter</Button>
    </form>
  );
}

export const pageSize = 20;

export function reportPage(filters: Filters) {
  const page = Number(filters.page);
  return Number.isInteger(page) && page > 0 && page <= 5000 ? page : 1;
}

export function ReportPagination({ filters, base, total }: { filters: Filters; base: string; total: number }) {
  const page = reportPage(filters);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1 && page === 1) return null;
  const href = (number: number) => {
    const query = new URLSearchParams({ page: String(number) });
    for (const key of ["q", "status", "severity"] as const) {
      if (filters[key]) query.set(key, filters[key]);
    }
    return `${base}?${query.toString()}`;
  };
  return (
    <nav className="flex flex-wrap items-center gap-3 p-3 text-sm" aria-label="Reports pagination">
      {page > 1 ? <Link className="btn" href={href(Math.min(page - 1, pages))}>Previous</Link> : null}
      <span className="muted">{page <= pages ? `Page ${page} of ${pages}` : "Page unavailable"}</span>
      {page < pages ? <Link className="btn" href={href(page + 1)}>Next</Link> : null}
    </nav>
  );
}

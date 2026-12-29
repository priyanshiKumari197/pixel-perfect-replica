import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { number } from "@/lib/format";
import { cn } from "@/lib/utils";
import { EmptyState } from "./states";

function SortButton({ column, sort, direction, onSort }) {
  const isActive = sort === column.key;
  const Icon = !isActive ? ChevronsUpDown : direction === "asc" ? ArrowUp : ArrowDown;
  return (
    <button
      type="button"
      className="inline-flex cursor-pointer items-center gap-1 hover:text-foreground"
      onClick={() => onSort(column.key, isActive && direction === "desc" ? "asc" : "desc")}
    >
      {column.label}
      <Icon className={cn("size-3.5", isActive && "text-primary-text")} />
    </button>
  );
}

// columns: [{ key, label, render?, align?, sortable? }]
// mobile(row): { title, subtitle, value, badge } shown as a card on phones.
export function DataTable({
  rows,
  columns,
  mobile,
  filters,
  setFilters,
  onOpen,
  openLabel = "View",
  rowActions,
  defaultSort = "date",
  pageSize = 10,
  emptyTitle = "Nothing matches",
  emptyText = "Try a different search, filter or date range.",
}) {
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(Math.max(1, Math.trunc(filters.page ?? 1)), pages);
  const start = (page - 1) * pageSize;
  const visible = rows.slice(start, start + pageSize);
  const sort = filters.sort ?? defaultSort;
  const direction = filters.dir ?? "desc";

  if (!rows.length) {
    return (
      <div className="border-t">
        <EmptyState title={emptyTitle} description={emptyText} />
      </div>
    );
  }

  return (
    <div>
      <div className="hidden overflow-x-auto border-t md:block">
        <table className="w-full text-sm">
          <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={
                    sort === column.key
                      ? direction === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                  className={cn(
                    "h-10 px-3 font-medium whitespace-nowrap first:pl-5",
                    column.align === "right" && "text-right",
                  )}
                >
                  {column.sortable ? (
                    <SortButton
                      column={column}
                      sort={sort}
                      direction={direction}
                      onSort={(key, dir) => setFilters({ sort: key, dir })}
                    />
                  ) : (
                    column.label
                  )}
                </th>
              ))}
              <th scope="col" className="h-10 px-3 pr-5 text-right font-medium">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {visible.map((row) => (
              <tr key={row.id} className="transition-colors hover:bg-muted/50">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      "h-14 px-3 whitespace-nowrap first:pl-5",
                      column.align === "right" && "text-right font-medium",
                    )}
                  >
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
                <td className="h-14 px-3 pr-5 text-right whitespace-nowrap">
                  {rowActions?.(row)}
                  {onOpen && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-primary-text"
                      aria-label={`${openLabel} ${row.id}`}
                      onClick={() => onOpen(row)}
                    >
                      {openLabel}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="divide-y border-t md:hidden">
        {visible.map((row) => {
          const card = mobile(row);
          const content = (
            <>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{card.title}</span>
                <span className="tabular mt-0.5 block truncate text-xs text-muted-foreground">
                  {card.subtitle}
                </span>
              </span>
              <span className="flex flex-col items-end gap-1.5">
                {card.value && <span className="tabular text-sm font-semibold">{card.value}</span>}
                {card.badge}
              </span>
            </>
          );
          const layout =
            "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-left";
          return (
            <li key={row.id}>
              {onOpen ? (
                <button
                  type="button"
                  className={cn(layout, "cursor-pointer active:bg-muted")}
                  onClick={() => onOpen(row)}
                >
                  {content}
                </button>
              ) : (
                <div className={layout}>{content}</div>
              )}
              {rowActions && (
                <div className="flex justify-end px-4 pb-3 empty:hidden">{rowActions(row)}</div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="flex items-center justify-between gap-3 border-t px-4 py-3 md:px-5">
        <p className="tabular text-xs text-muted-foreground">
          {number(start + 1)}–{number(start + visible.length)} of {number(rows.length)}
        </p>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            aria-label="Previous page"
            disabled={page === 1}
            onClick={() => setFilters({ page: page - 1 })}
          >
            <ChevronLeft />
          </Button>
          <span className="tabular px-2 text-xs text-muted-foreground">
            Page {number(page)} of {number(pages)}
          </span>
          <Button
            variant="outline"
            size="icon"
            aria-label="Next page"
            disabled={page === pages}
            onClick={() => setFilters({ page: page + 1 })}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}

import type { Row, Table as TanStackTable } from "@tanstack/react-table";
import { Badge } from "@/components/shadcn/badge";
import { Checkbox } from "@/components/shadcn/checkbox";
import { cn } from "@/lib/utils";

type MobileCardRender<TData> = (row: Row<TData>) => React.ReactNode;

type Props<TData> = {
  table: TanStackTable<TData>;
  renderCard: MobileCardRender<TData>;
  className?: string;
  testId?: string;
};

/**
 * Compact card list that reuses the same TanStack row model (no second data pipeline).
 */
export function EnterpriseDataTableMobile<TData>({
  table,
  renderCard,
  className,
  testId = "enterprise-data-table-mobile",
}: Props<TData>) {
  const rows = table.getRowModel().rows;
  return (
    <div className={cn("exits-ent-table__mobile", className)} data-testid={testId}>
      {rows.map((row) => (
        <div
          key={row.id}
          className="exits-ent-table__mobile-card"
          data-selected={row.getIsSelected() ? "true" : undefined}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">{renderCard(row)}</div>
            <Checkbox
              checked={row.getIsSelected()}
              onCheckedChange={(value) => row.toggleSelected(value === true)}
              aria-label={`Select row ${row.id}`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function enterpriseStatusBadge(status: string) {
  const tone =
    status === "paid"
      ? "success"
      : status === "void"
        ? "danger"
        : status === "open"
          ? "info"
          : "neutral";
  return (
    <Badge tone={tone} appearance="soft">
      {status}
    </Badge>
  );
}

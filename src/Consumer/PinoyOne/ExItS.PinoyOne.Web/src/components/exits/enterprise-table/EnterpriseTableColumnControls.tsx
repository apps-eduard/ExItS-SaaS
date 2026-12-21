import { useRef } from "react";
import type { Table as TanStackTable } from "@tanstack/react-table";
import {
  ArrowLeft,
  ArrowRight,
  Columns3,
  Pin,
  PinOff,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";

type ControlSize = "sm" | "md" | "lg" | "default";

type Props<TData> = {
  table: TanStackTable<TData>;
  onResetLayout?: () => void;
  enablePinning?: boolean;
  enableReorder?: boolean;
  controlSize?: ControlSize;
};

function columnLabel(column: { id: string; columnDef: { header?: unknown } }) {
  return typeof column.columnDef.header === "string" ? column.columnDef.header : column.id;
}

export function EnterpriseTableColumnControls<TData>({
  table,
  onResetLayout,
  enablePinning = true,
  enableReorder = true,
  controlSize = "md",
}: Props<TData>) {
  const buttonSize = controlSize === "default" ? "default" : controlSize;
  const dragId = useRef<string | null>(null);
  const hideable = table.getAllLeafColumns().filter((column) => column.getCanHide());
  const orderable = table
    .getAllLeafColumns()
    .filter((column) => column.id !== "select" && column.id !== "actions");

  function moveColumn(columnId: string, direction: -1 | 1) {
    const order =
      table.getState().columnOrder.length > 0
        ? [...table.getState().columnOrder]
        : table.getAllLeafColumns().map((c) => c.id);
    const index = order.indexOf(columnId);
    if (index < 0) return;
    const next = index + direction;
    if (next < 0 || next >= order.length) return;
    const swapped = [...order];
    const tmp = swapped[index]!;
    swapped[index] = swapped[next]!;
    swapped[next] = tmp;
    table.setColumnOrder(swapped);
  }

  function onDropReorder(targetId: string) {
    const from = dragId.current;
    dragId.current = null;
    if (!from || from === targetId) return;
    const order =
      table.getState().columnOrder.length > 0
        ? [...table.getState().columnOrder]
        : table.getAllLeafColumns().map((c) => c.id);
    const fromIndex = order.indexOf(from);
    const toIndex = order.indexOf(targetId);
    if (fromIndex < 0 || toIndex < 0) return;
    order.splice(fromIndex, 1);
    order.splice(toIndex, 0, from);
    table.setColumnOrder(order);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size={buttonSize} variant="outline">
          <Columns3 className="size-4" aria-hidden />
          Columns
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuLabel>Visibility</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {hideable.map((column) => (
          <DropdownMenuCheckboxItem
            key={column.id}
            checked={column.getIsVisible()}
            onCheckedChange={(value) => column.toggleVisibility(Boolean(value))}
            onSelect={(event) => event.preventDefault()}
          >
            {columnLabel(column)}
          </DropdownMenuCheckboxItem>
        ))}

        {enableReorder ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Order</DropdownMenuLabel>
            {orderable.map((column) => (
              <div
                key={`order-${column.id}`}
                className="flex items-center gap-1 px-2 py-1"
                draggable
                onDragStart={() => {
                  dragId.current = column.id;
                }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => onDropReorder(column.id)}
              >
                <span className="min-w-0 flex-1 truncate text-sm">{columnLabel(column)}</span>
                <ExitsTooltip content="Move left">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Move ${columnLabel(column)} left`}
                    onClick={() => moveColumn(column.id, -1)}
                  >
                    <ArrowLeft className="size-3.5" aria-hidden />
                  </Button>
                </ExitsTooltip>
                <ExitsTooltip content="Move right">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Move ${columnLabel(column)} right`}
                    onClick={() => moveColumn(column.id, 1)}
                  >
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Button>
                </ExitsTooltip>
              </div>
            ))}
          </>
        ) : null}

        {enablePinning ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Pin</DropdownMenuLabel>
            {orderable.map((column) => {
              const pinned = column.getIsPinned();
              return (
                <div key={`pin-${column.id}`} className="flex items-center gap-1 px-2 py-1">
                  <span className="min-w-0 flex-1 truncate text-sm">{columnLabel(column)}</span>
                  <Button
                    size="icon-sm"
                    variant={pinned === "left" ? "secondary" : "ghost"}
                    aria-label={`Pin ${columnLabel(column)} left`}
                    onClick={() => column.pin(pinned === "left" ? false : "left")}
                  >
                    <Pin className="size-3.5" aria-hidden />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant={pinned === "right" ? "secondary" : "ghost"}
                    aria-label={`Unpin ${columnLabel(column)}`}
                    onClick={() => column.pin(false)}
                  >
                    <PinOff className="size-3.5" aria-hidden />
                  </Button>
                </div>
              );
            })}
          </>
        ) : null}

        {onResetLayout ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault();
                onResetLayout();
              }}
            >
              <RotateCcw className="size-4" aria-hidden />
              Reset column layout
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

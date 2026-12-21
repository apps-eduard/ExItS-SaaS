import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, Eye, Pencil, Trash2 } from "lucide-react";
import {
  enterpriseSelectColumnCell,
  enterpriseSelectColumnHeader,
  enterpriseStatusBadge,
} from "@/components/exits/enterprise-table";
import { Button } from "@/components/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import type { EnterpriseExportColumn } from "@/lib/enterprise-table/enterprise-export";
import type { EnterpriseFixtureRow } from "@/lib/enterprise-table";

export function createEnterpriseDemoColumns(): ColumnDef<EnterpriseFixtureRow, unknown>[] {
  return [
    {
      id: "select",
      size: 44,
      minSize: 44,
      maxSize: 48,
      enableSorting: false,
      enableHiding: false,
      enableResizing: false,
      header: ({ table }) => enterpriseSelectColumnHeader({ table }),
      cell: ({ row }) => enterpriseSelectColumnCell({ row }),
    },
    {
      accessorKey: "name",
      header: "Name",
      size: 220,
      minSize: 140,
      meta: { flex: true },
      cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
    },
    {
      accessorKey: "sku",
      header: "SKU",
      size: 140,
      minSize: 110,
      meta: { flex: true },
    },
    {
      accessorKey: "category",
      header: "Category",
      size: 120,
      minSize: 96,
      meta: { flex: true },
    },
    {
      accessorKey: "amount",
      header: "Amount",
      size: 120,
      minSize: 100,
      maxSize: 160,
      cell: ({ row }) => (
        <MoneyDisplay
          amount={row.original.amount}
          variant="table"
          className="exits-ent-table__money"
        />
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      size: 100,
      minSize: 88,
      maxSize: 120,
      cell: ({ row }) => enterpriseStatusBadge(row.original.status),
    },
    {
      accessorKey: "updatedAt",
      header: "Updated",
      size: 110,
      minSize: 96,
      maxSize: 140,
    },
    {
      id: "actions",
      header: "Actions",
      size: 56,
      minSize: 52,
      maxSize: 64,
      enableSorting: false,
      enableHiding: false,
      enableResizing: false,
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon-sm" variant="ghost" aria-label={`Actions for ${row.original.name}`}>
              <MoreHorizontal className="size-4" aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              <Eye className="size-4" aria-hidden />
              View
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Pencil className="size-4" aria-hidden />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive">
              <Trash2 className="size-4" aria-hidden />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];
}

/** Typed export definition for Design Studio fixtures — values, not React cells. */
export function createEnterpriseDemoExportColumns(): EnterpriseExportColumn<EnterpriseFixtureRow>[] {
  return [
    { id: "name", header: "Name", getValue: (row) => row.name },
    { id: "sku", header: "SKU", getValue: (row) => row.sku },
    { id: "category", header: "Category", getValue: (row) => row.category },
    {
      id: "amount",
      header: "Amount",
      align: "end",
      getValue: (row) => Number(row.amount.toFixed(2)),
    },
    { id: "status", header: "Status", getValue: (row) => row.status },
    { id: "updatedAt", header: "Updated", getValue: (row) => row.updatedAt },
  ];
}

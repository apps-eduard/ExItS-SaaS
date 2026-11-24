import type { Row, Table as TanStackTable } from "@tanstack/react-table";
import { buildCsvWithMetadata, downloadCsvFile, neutralizeCsvInjection } from "@/lib/csv";
import { downloadBlob } from "@/lib/download-blob";

export type EnterpriseExportCell = string | number | boolean | null;

export type EnterpriseExportColumn<TData> = {
  id: string;
  header: string;
  getValue: (row: TData) => EnterpriseExportCell;
  /** Prefer end for amounts */
  align?: "start" | "end";
};

export type EnterpriseExportScope = "page" | "selected" | "filtered";

export type EnterpriseExportConfig<TData> = {
  title: string;
  filenameBase?: string;
  columns: ReadonlyArray<EnterpriseExportColumn<TData>>;
  enablePrint?: boolean;
  enableExport?: boolean;
  /**
   * Server / large datasets: authorized complete filtered fetch.
   * When omitted in server mode, "All filtered results" is disabled.
   */
  fetchAllFiltered?: () => Promise<TData[]>;
  /** Hard ceiling for in-browser filtered export (default 5_000). */
  maxClientExportRows?: number;
  /** Table mode hint for scope availability. */
  mode?: "client" | "server";
};

export type EnterpriseExportModel = {
  title: string;
  filenameBase: string;
  scopeLabel: string;
  exportedAt: string;
  headers: string[];
  aligns: Array<"start" | "end">;
  rows: EnterpriseExportCell[][];
};

export type ResolveExportRowsResult<TData> =
  | { ok: true; rows: TData[]; scopeLabel: string }
  | { ok: false; reason: string };

const DEFAULT_MAX_FILTERED = 5_000;

function stamp(): string {
  return new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
}

export function sanitizeEnterpriseFilenameBase(value: string): string {
  return (
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "enterprise-table"
  );
}

export function buildEnterpriseExportModel<TData>(
  config: EnterpriseExportConfig<TData>,
  rows: TData[],
  scopeLabel: string,
): EnterpriseExportModel {
  const visible = config.columns;
  return {
    title: config.title,
    filenameBase: sanitizeEnterpriseFilenameBase(config.filenameBase ?? config.title),
    scopeLabel,
    exportedAt: new Date().toISOString(),
    headers: visible.map((column) => column.header),
    aligns: visible.map((column) => column.align ?? "start"),
    rows: rows.map((row) => visible.map((column) => column.getValue(row))),
  };
}

export async function resolveEnterpriseExportRows<TData>(
  table: TanStackTable<TData>,
  config: EnterpriseExportConfig<TData>,
  scope: EnterpriseExportScope,
): Promise<ResolveExportRowsResult<TData>> {
  if (scope === "page") {
    return {
      ok: true,
      rows: table.getRowModel().rows.map((row) => row.original),
      scopeLabel: "Current page",
    };
  }

  if (scope === "selected") {
    const selectedState = table.getState().rowSelection;
    const selectedIds = Object.keys(selectedState).filter((id) => selectedState[id]);
    if (selectedIds.length === 0) {
      return { ok: false, reason: "Select at least one row to export." };
    }
    const selectedRows = table.getSelectedRowModel().rows;
    if (selectedRows.length < selectedIds.length) {
      return {
        ok: false,
        reason:
          "Some selected rows are not loaded in the current table data. Export only loaded selections, or use an authorized complete export.",
      };
    }
    return {
      ok: true,
      rows: selectedRows.map((row: Row<TData>) => row.original),
      scopeLabel: "Selected rows",
    };
  }

  // filtered
  const maxRows = config.maxClientExportRows ?? DEFAULT_MAX_FILTERED;
  if (config.mode === "server") {
    if (!config.fetchAllFiltered) {
      return {
        ok: false,
        reason:
          "All filtered results requires an authorized export adapter. Complete filtered export is not available for this table.",
      };
    }
    const rows = await config.fetchAllFiltered();
    if (rows.length > maxRows) {
      return {
        ok: false,
        reason: `Filtered export exceeds the safe browser limit (${maxRows.toLocaleString()} rows). Narrow filters or use a server export.`,
      };
    }
    return { ok: true, rows, scopeLabel: "All filtered results" };
  }

  const filtered = table.getFilteredRowModel().rows.map((row) => row.original);
  if (filtered.length > maxRows) {
    return {
      ok: false,
      reason: `Filtered export exceeds the safe browser limit (${maxRows.toLocaleString()} rows). Narrow filters first.`,
    };
  }
  return { ok: true, rows: filtered, scopeLabel: "All filtered results" };
}

function cellToDisplay(value: EnterpriseExportCell): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
  if (typeof value === "boolean") return value ? "true" : "false";
  return neutralizeCsvInjection(value);
}

export function downloadEnterpriseCsv(model: EnterpriseExportModel): void {
  const text = buildCsvWithMetadata(
    [
      [model.title, model.scopeLabel],
      ["Exported at", model.exportedAt],
      ["Row count", String(model.rows.length)],
    ],
    {
      headers: model.headers,
      rows: model.rows,
    },
  );
  downloadCsvFile(`${model.filenameBase}-${stamp()}.csv`, text);
}

export async function downloadEnterpriseXlsx(model: EnterpriseExportModel): Promise<void> {
  const XLSX = await import("xlsx");
  const sheetRows: Array<Array<string | number | boolean>> = [
    [model.title, model.scopeLabel],
    ["Exported at", model.exportedAt],
    ["Row count", model.rows.length],
    [],
    model.headers,
    ...model.rows.map((row) =>
      row.map((cell) => {
        if (typeof cell === "number" || typeof cell === "boolean") return cell;
        if (cell == null) return "";
        return neutralizeCsvInjection(String(cell));
      }),
    ),
  ];
  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.aoa_to_sheet(sheetRows);
  XLSX.utils.book_append_sheet(workbook, sheet, "Data");
  const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
  downloadBlob(
    `${model.filenameBase}-${stamp()}.xlsx`,
    buffer,
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  );
}

export async function downloadEnterprisePdf(model: EnterpriseExportModel): Promise<void> {
  const [{ jsPDF }, autoTableModule] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const autoTable = autoTableModule.default;
  const wide = model.headers.length > 6;
  const doc = new jsPDF({
    orientation: wide ? "landscape" : "portrait",
    unit: "pt",
    format: "a4",
  });
  doc.setFontSize(14);
  doc.text(model.title, 40, 40);
  doc.setFontSize(10);
  doc.text(`${model.scopeLabel} · ${model.rows.length} rows`, 40, 58);
  doc.text(`Exported ${model.exportedAt}`, 40, 72);

  autoTable(doc, {
    startY: 88,
    head: [model.headers],
    body: model.rows.map((row) => row.map((cell) => cellToDisplay(cell))),
    styles: { fontSize: 8, cellPadding: 4 },
    headStyles: { fillColor: [30, 64, 175] },
    columnStyles: Object.fromEntries(
      model.aligns.map((align, index) => [
        index,
        { halign: align === "end" ? "right" : "left" },
      ]),
    ),
    didDrawPage: (data) => {
      const page = doc.getNumberOfPages();
      doc.setFontSize(8);
      doc.text(
        `Page ${page}`,
        data.settings.margin.left,
        doc.internal.pageSize.getHeight() - 16,
      );
    },
  });

  const buffer = doc.output("arraybuffer");
  downloadBlob(`${model.filenameBase}-${stamp()}.pdf`, buffer, "application/pdf");
}

/** Print from explicit export rows — not the virtualized DOM window. */
export function printEnterpriseReport(model: EnterpriseExportModel): void {
  const escape = (value: string) =>
    value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const head = model.headers
    .map((header, index) => {
      const align = model.aligns[index] === "end" ? "right" : "left";
      return `<th style="text-align:${align}">${escape(header)}</th>`;
    })
    .join("");
  const body = model.rows
    .map((row) => {
      const cells = row
        .map((cell, index) => {
          const align = model.aligns[index] === "end" ? "right" : "left";
          return `<td style="text-align:${align};font-variant-numeric:tabular-nums">${escape(
            cellToDisplay(cell),
          )}</td>`;
        })
        .join("");
      return `<tr>${cells}</tr>`;
    })
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>${escape(model.title)}</title>
<style>
  @page { margin: 1.2cm; }
  body { font-family: Inter, system-ui, sans-serif; color: #0f172a; background: #fff; margin: 0; padding: 16px; }
  h1 { font-size: 18px; margin: 0 0 6px; }
  .meta { font-size: 12px; color: #475569; margin-bottom: 14px; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; }
  th { background: #f1f5f9; text-align: left; }
  tr { page-break-inside: avoid; }
</style>
</head>
<body>
  <h1>${escape(model.title)}</h1>
  <div class="meta">${escape(model.scopeLabel)} · ${model.rows.length} rows · ${escape(model.exportedAt)}</div>
  <table>
    <thead><tr>${head}</tr></thead>
    <tbody>${body}</tbody>
  </table>
</body>
</html>`;

  const frame = window.open("", "_blank", "noopener,noreferrer,width=960,height=720");
  if (!frame) {
    throw new Error("Pop-up blocked. Allow pop-ups to print.");
  }
  frame.document.open();
  frame.document.write(html);
  frame.document.close();
  frame.focus();
  frame.onload = () => {
    frame.print();
  };
  // Fallback if onload already fired
  window.setTimeout(() => {
    try {
      frame.print();
    } catch {
      /* ignore */
    }
  }, 250);
}

export function filteredScopeAvailability(
  config: EnterpriseExportConfig<unknown>,
): { enabled: boolean; reason?: string } {
  if (config.mode === "server" && !config.fetchAllFiltered) {
    return {
      enabled: false,
      reason: "Requires an authorized complete filtered export adapter.",
    };
  }
  return { enabled: true };
}

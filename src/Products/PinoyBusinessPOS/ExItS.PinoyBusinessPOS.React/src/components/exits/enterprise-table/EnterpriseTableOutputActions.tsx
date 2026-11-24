import { useState } from "react";
import type { Table as TanStackTable } from "@tanstack/react-table";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import {
  buildEnterpriseExportModel,
  downloadEnterpriseCsv,
  downloadEnterprisePdf,
  downloadEnterpriseXlsx,
  filteredScopeAvailability,
  printEnterpriseReport,
  resolveEnterpriseExportRows,
  type EnterpriseExportConfig,
  type EnterpriseExportScope,
} from "@/lib/enterprise-table/enterprise-export";
import { cn } from "@/lib/utils";

type ControlSize = "sm" | "md" | "lg" | "default";

type Props<TData> = {
  table: TanStackTable<TData>;
  config: EnterpriseExportConfig<TData>;
  controlSize?: ControlSize;
  className?: string;
  testId?: string;
};

const SCOPES: { id: EnterpriseExportScope; label: string }[] = [
  { id: "page", label: "Current page" },
  { id: "selected", label: "Selected rows" },
  { id: "filtered", label: "All filtered results" },
];

function mapButtonSize(controlSize: ControlSize) {
  if (controlSize === "lg") return "default" as const;
  if (controlSize === "sm") return "sm" as const;
  return "sm" as const;
}

export function EnterpriseTableOutputActions<TData>({
  table,
  config,
  controlSize = "md",
  className,
  testId = "enterprise-table-output",
}: Props<TData>) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const buttonSize = mapButtonSize(controlSize);
  const enablePrint = config.enablePrint !== false;
  const enableExport = config.enableExport !== false;
  const filteredAvail = filteredScopeAvailability(
    config as EnterpriseExportConfig<unknown>,
  );

  async function run(
    format: "csv" | "xlsx" | "pdf" | "print",
    scope: EnterpriseExportScope,
  ) {
    setMessage(null);
    setBusy(true);
    try {
      const resolved = await resolveEnterpriseExportRows(table, config, scope);
      if (!resolved.ok) {
        setMessage(resolved.reason);
        return;
      }
      if (resolved.rows.length === 0) {
        setMessage("No rows to export for that scope.");
        return;
      }
      const model = buildEnterpriseExportModel(config, resolved.rows, resolved.scopeLabel);
      if (format === "csv") downloadEnterpriseCsv(model);
      else if (format === "xlsx") await downloadEnterpriseXlsx(model);
      else if (format === "pdf") await downloadEnterprisePdf(model);
      else printEnterpriseReport(model);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Export failed.");
    } finally {
      setBusy(false);
    }
  }

  if (!enablePrint && !enableExport) return null;

  return (
    <div className={cn("exits-ent-table__output", className)} data-testid={testId}>
      {enablePrint ? (
        <DropdownMenu>
          <ExitsTooltip content="Print">
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                size={buttonSize}
                variant="outline"
                disabled={busy}
                aria-label="Print table"
                data-testid={`${testId}-print`}
              >
                <Printer className="size-4" aria-hidden />
                <span className="hidden sm:inline">Print</span>
              </Button>
            </DropdownMenuTrigger>
          </ExitsTooltip>
          <DropdownMenuContent align="end" className="min-w-52">
            <DropdownMenuLabel>Print scope</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {SCOPES.map((scope) => {
              const disabled = scope.id === "filtered" && !filteredAvail.enabled;
              return (
                <DropdownMenuItem
                  key={scope.id}
                  disabled={disabled || busy}
                  title={disabled ? filteredAvail.reason : undefined}
                  onSelect={(event) => {
                    event.preventDefault();
                    if (disabled) {
                      setMessage(filteredAvail.reason ?? null);
                      return;
                    }
                    void run("print", scope.id);
                  }}
                >
                  {scope.label}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}

      {enableExport ? (
        <DropdownMenu>
          <ExitsTooltip content="Export">
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                size={buttonSize}
                variant="outline"
                disabled={busy}
                aria-label="Export table"
                data-testid={`${testId}-export`}
              >
                <Download className="size-4" aria-hidden />
                <span className="hidden sm:inline">Export</span>
              </Button>
            </DropdownMenuTrigger>
          </ExitsTooltip>
          <DropdownMenuContent align="end" className="min-w-56">
            <DropdownMenuLabel>Export</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {(["csv", "xlsx", "pdf"] as const).map((format) => (
              <DropdownMenuSub key={format}>
                <DropdownMenuSubTrigger>
                  {format === "csv" ? "CSV (.csv)" : format === "xlsx" ? "Excel (.xlsx)" : "PDF (.pdf)"}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {SCOPES.map((scope) => {
                    const disabled = scope.id === "filtered" && !filteredAvail.enabled;
                    return (
                      <DropdownMenuItem
                        key={`${format}-${scope.id}`}
                        disabled={disabled || busy}
                        title={disabled ? filteredAvail.reason : undefined}
                        onSelect={(event) => {
                          event.preventDefault();
                          if (disabled) {
                            setMessage(filteredAvail.reason ?? null);
                            return;
                          }
                          void run(format, scope.id);
                        }}
                      >
                        {scope.label}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}

      {message ? (
        <span className="exits-ent-table__output-msg" role="status" aria-live="polite">
          {message}
        </span>
      ) : null}
      {busy ? (
        <span className="exits-ent-table__meta" aria-live="polite">
          Preparing…
        </span>
      ) : null}
    </div>
  );
}

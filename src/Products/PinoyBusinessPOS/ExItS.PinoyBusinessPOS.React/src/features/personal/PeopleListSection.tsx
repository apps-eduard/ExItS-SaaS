import { Download, Filter, Users } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useReducedMotion } from "motion/react";
import { EmptyState } from "@/components/exits/EmptyState";
import { ExitsExpandableSearch } from "@/components/exits/ExitsExpandableSearch";
import { ExitsSortToggle, type ExitsSortDirection } from "@/components/exits/ExitsSortToggle";
import { ExitsFileFormatIcon } from "@/components/exits/ExitsTable";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { PageHeader } from "@/components/exits/PageHeader";
import { Button } from "@/components/shadcn/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import { DropdownMenu, MenuItem, useDismissibleOpen } from "@/components/ui/dropdown-menu";
import { PeopleAddGlassSpeedDial } from "@/features/personal/PeopleAddGlassSpeedDial";
import { PeopleMobileRow } from "@/features/personal/PeopleMobileRow";
import {
  type PeopleConnectionStatus,
  type PeopleRowModel,
} from "@/features/personal/people-status";
import {
  readPersonalListState,
  writePersonalListState,
} from "@/features/personal/personal-list-state";
import {
  buildPeopleTableExportModel,
  downloadPeopleTableCsv,
  downloadPeopleTablePdf,
  downloadPeopleTableXlsx,
  type PeopleTableExportLabels,
} from "@/features/personal/people-table-output";
import { useI18n } from "@/i18n/I18nProvider";
import type { TranslateFn } from "@/i18n/messages";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { cn } from "@/lib/cn";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { navigateWithReturn } from "@/navigation/smart-back";
import "@/features/personal/people-directory.css";

export type PeopleListFilter = "all" | "connected" | "pending" | "local" | "not_connected";
/** Name sort direction only — Status / Amount criteria removed. */
export type PeopleListSortDirection = ExitsSortDirection;

const DIRECTORY_FILTERS: ReadonlyArray<{
  key: Exclude<PeopleListFilter, "not_connected">;
  labelKey:
    | "people.filter.all"
    | "people.filter.connected"
    | "people.filter.pending"
    | "people.filter.local";
}> = [
  { key: "all", labelKey: "people.filter.all" },
  { key: "connected", labelKey: "people.filter.connected" },
  { key: "pending", labelKey: "people.filter.pending" },
  { key: "local", labelKey: "people.filter.local" },
];

function matchesFilter(row: PeopleRowModel, filter: PeopleListFilter): boolean {
  switch (filter) {
    case "connected":
      return row.connectionStatus === "connected";
    case "pending":
      return (
        row.connectionStatus === "request_sent" || row.connectionStatus === "request_received"
      );
    case "local":
      return row.connectionStatus === "local";
    case "not_connected":
      return row.connectionStatus === "not_connected";
    default:
      return true;
  }
}

export function filterPeopleRows(
  rows: PeopleRowModel[],
  filter: PeopleListFilter,
  search: string,
  direction: PeopleListSortDirection = "asc",
): PeopleRowModel[] {
  const needle = search.trim().toLowerCase();
  const nameCmp = (a: PeopleRowModel, b: PeopleRowModel) =>
    a.contact.displayName.localeCompare(b.contact.displayName);
  return rows
    .filter((row) => matchesFilter(row, filter))
    .filter((row) => {
      if (!needle) {
        return true;
      }
      const hay = `${row.contact.displayName} ${row.publicUserId ?? ""}`.toLowerCase();
      return hay.includes(needle);
    })
    .sort((a, b) => (direction === "desc" ? nameCmp(b, a) : nameCmp(a, b)));
}

/** Compact list labels: Connected / Pending / Local Contact. */
export function peopleListStatusLabel(status: PeopleConnectionStatus, t: TranslateFn): string {
  switch (status) {
    case "connected":
      return t("people.status.connected");
    case "request_sent":
    case "request_received":
      return t("people.filter.pending");
    case "local":
      return t("people.contactSheet.localContact");
    case "blocked":
      return t("people.status.blocked");
    default:
      return t("people.status.notConnected");
  }
}

function peopleDetailStatusLabel(status: PeopleConnectionStatus, t: TranslateFn): string {
  switch (status) {
    case "connected":
      return t("people.status.connected");
    case "request_sent":
      return t("people.status.requestSent");
    case "request_received":
      return t("people.status.requestReceived");
    case "blocked":
      return t("people.status.blocked");
    case "local":
      return t("people.status.local");
    default:
      return t("people.status.notConnected");
  }
}

function letterKey(name: string): string {
  const ch = name.trim().charAt(0).toUpperCase();
  return ch >= "A" && ch <= "Z" ? ch : "#";
}

export function groupPeopleRowsByLetter(
  rows: PeopleRowModel[],
  direction: PeopleListSortDirection = "asc",
): Array<[string, PeopleRowModel[]]> {
  const map = new Map<string, PeopleRowModel[]>();
  for (const row of rows) {
    const key = letterKey(row.contact.displayName);
    const list = map.get(key) ?? [];
    list.push(row);
    map.set(key, list);
  }
  return [...map.entries()].sort(([a], [b]) => {
    if (a === "#") return 1;
    if (b === "#") return -1;
    return direction === "desc" ? b.localeCompare(a) : a.localeCompare(b);
  });
}

function PeopleDirectoryExport({
  disabled,
  onCsv,
  onXlsx,
  onPdf,
}: {
  disabled: boolean;
  onCsv: () => void;
  onXlsx: () => void;
  onPdf: () => void;
}) {
  const { t } = useI18n();
  const downloadMenu = useDismissibleOpen(false);

  return (
    <DropdownMenu
      open={downloadMenu.open}
      onOpenChange={downloadMenu.setOpen}
      align="end"
      menuLabel={t("people.summaryBar.download")}
      className="people-directory__export-wrap"
      menuClassName="people-list-summary__download-menu"
      trigger={({ id, expanded, controls, onClick, onKeyDown }) => (
        <ExitsTooltip content={t("people.summaryBar.download")}>
          <button
            type="button"
            id={id}
            className="people-directory__export"
            aria-label={t("people.summaryBar.download")}
            aria-haspopup="menu"
            aria-expanded={expanded}
            aria-controls={controls}
            data-testid="people-list-summary-download"
            disabled={disabled}
            onClick={onClick}
            onKeyDown={onKeyDown}
          >
            <Download className="size-[1.05rem] shrink-0" strokeWidth={2.25} aria-hidden />
          </button>
        </ExitsTooltip>
      )}
    >
      <MenuItem
        data-testid="people-list-summary-csv"
        disabled={disabled}
        onSelect={() => {
          onCsv();
          downloadMenu.setOpen(false);
        }}
      >
        <ExitsFileFormatIcon format="csv" />
        {t("exitsTable.exportCsv")}
      </MenuItem>
      <MenuItem
        data-testid="people-list-summary-xlsx"
        disabled={disabled}
        onSelect={() => {
          onXlsx();
          downloadMenu.setOpen(false);
        }}
      >
        <ExitsFileFormatIcon format="xlsx" />
        {t("exitsTable.exportExcel")}
      </MenuItem>
      <MenuItem
        data-testid="people-list-summary-pdf"
        disabled={disabled}
        onSelect={() => {
          onPdf();
          downloadMenu.setOpen(false);
        }}
      >
        <ExitsFileFormatIcon format="pdf" />
        {t("exitsTable.exportPdf")}
      </MenuItem>
    </DropdownMenu>
  );
}

export function PeopleListSection({
  rows,
  toolbarStart,
  onAddLocal,
  onAddExits,
}: {
  rows: PeopleRowModel[];
  toolbarStart?: ReactNode;
  onAddLocal: () => void;
  onAddExits: () => void;
}) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const restored = readPersonalListState<{
    search: string;
    filter: PeopleListFilter;
    sortDirection: PeopleListSortDirection;
  }>("people");
  const [search, setSearch] = useState(restored?.search ?? "");
  const [searchOpen, setSearchOpen] = useState(Boolean(restored?.search));
  const [filter, setFilter] = useState<PeopleListFilter>(restored?.filter ?? "all");
  const [sortDirection, setSortDirection] = useState<PeopleListSortDirection>(
    restored?.sortDirection ?? "asc",
  );

  const listStatusLabel = (status: PeopleConnectionStatus) => peopleListStatusLabel(status, t);

  const filteredRows = useMemo(
    () => filterPeopleRows(rows, filter, search, sortDirection),
    [filter, rows, search, sortDirection],
  );

  const letterGroups = useMemo(
    () => groupPeopleRowsByLetter(filteredRows, sortDirection),
    [filteredRows, sortDirection],
  );

  useEffect(() => {
    writePersonalListState("people", { search, filter, sortDirection });
  }, [filter, search, sortDirection]);

  const exportLabels: PeopleTableExportLabels = {
    name: t("people.displayName"),
    contact: t("people.column.contact"),
    email: t("people.column.email"),
    status: t("people.column.status"),
    lent: t("people.detail.iLentAction"),
    owe: t("people.detail.iOweAction"),
  };

  function exportModel() {
    return buildPeopleTableExportModel(filteredRows, (status) => peopleDetailStatusLabel(status, t));
  }

  const filterCounts = useMemo(() => {
    const counts: Record<PeopleListFilter, number> = {
      all: rows.length,
      connected: 0,
      pending: 0,
      local: 0,
      not_connected: 0,
    };
    for (const row of rows) {
      if (row.connectionStatus === "connected") counts.connected += 1;
      if (
        row.connectionStatus === "request_sent" ||
        row.connectionStatus === "request_received"
      ) {
        counts.pending += 1;
      }
      if (row.connectionStatus === "local") counts.local += 1;
      if (row.connectionStatus === "not_connected") counts.not_connected += 1;
    }
    return counts;
  }, [rows]);

  function cycleFilter() {
    const order = DIRECTORY_FILTERS.map((item) => item.key);
    const idx = order.indexOf(filter as (typeof order)[number]);
    const next = order[(idx + 1) % order.length] ?? "all";
    setFilter(next);
  }

  const showToolbar = rows.length > 0;

  return (
    <section
      className="people-directory people-list-section"
      data-testid="people-list-section"
      aria-label={t("people.title")}
    >
      <PageHeader
        variant="compact"
        contextual
        title={t("people.title")}
        backTo={personalPageBackNav.home.to}
        backLabel={t(personalPageBackNav.home.labelKey)}
        backTestId="page-header-back-people"
        actions={
          <div data-testid="people-list-header-actions">
            <PeopleAddGlassSpeedDial
              trigger="plus"
              onAddLocal={onAddLocal}
              onAddExits={onAddExits}
            />
          </div>
        }
      />

      <section
        className="people-directory__summary"
        data-testid="people-list-summary"
        aria-label={t("people.summaryBar.count").replace("{count}", String(rows.length))}
      >
        <div className="people-directory__summary-main">
          <span className="people-directory__summary-icon" aria-hidden>
            <Users className="size-5" strokeWidth={2.25} />
          </span>
          <div className="people-directory__summary-text">
            <p className="people-directory__summary-count" data-testid="people-list-summary-count">
              {t("people.summaryBar.count").replace("{count}", String(rows.length))}
            </p>
            <p className="people-directory__summary-meta">
              <span className="people-directory__stat">
                <span className="people-directory__dot people-directory__dot--connected" aria-hidden />
                {filterCounts.connected} {t("people.filter.connected")}
              </span>
              <span className="people-directory__stat">
                <span className="people-directory__dot people-directory__dot--local" aria-hidden />
                {filterCounts.local} {t("people.filter.local")}
              </span>
            </p>
          </div>
        </div>
        <PeopleDirectoryExport
          disabled={filteredRows.length === 0}
          onCsv={() => downloadPeopleTableCsv(exportModel(), exportLabels)}
          onXlsx={() => downloadPeopleTableXlsx(exportModel(), exportLabels)}
          onPdf={() => downloadPeopleTablePdf(exportModel(), exportLabels)}
        />
      </section>

      {showToolbar ? (
        <div
          className={cn(
            "people-directory__toolbar",
            searchOpen && "people-directory__toolbar--search-open",
          )}
          data-testid="people-search-row"
        >
          {toolbarStart}
          <div className="people-directory__search">
            <ExitsExpandableSearch
              layoutGroupId="people-directory"
              collapsedWidth="100%"
              expandedWidth="100%"
              value={search}
              onValueChange={setSearch}
              expanded={searchOpen}
              onExpandedChange={setSearchOpen}
              label={t("people.searchShort")}
              placeholder={t("people.searchPlaceholder")}
              searchAriaLabel={t("people.search")}
              clearAriaLabel={t("people.searchClear")}
              closeAriaLabel={t("people.searchClose")}
              data-testid="people-search"
            />
          </div>
          {!searchOpen ? (
            <div className="people-directory__tools">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="people-directory__tool"
                aria-pressed={filter !== "all"}
                aria-label={t("people.filter.label")}
                data-testid="people-filter"
                onClick={cycleFilter}
              >
                <Filter className="size-4 shrink-0" aria-hidden strokeWidth={2} />
                <span>{t("people.filterShort")}</span>
              </Button>
              <ExitsSortToggle
                direction={sortDirection}
                onDirectionChange={setSortDirection}
                nextActionWhenAsc={t("people.sort.za")}
                nextActionWhenDesc={t("people.sort.az")}
                data-testid="people-sort"
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {showToolbar ? (
        <Tabs
          value={filter === "not_connected" ? "all" : filter}
          onValueChange={(value) => setFilter(value as PeopleListFilter)}
          className="people-directory__filters"
        >
          <TabsList
            scrollable
            aria-label={t("people.filter.label")}
            data-testid="people-status-filters"
            transition={reduceMotion ? { duration: 0 } : exitsTween.nav}
          >
            {DIRECTORY_FILTERS.map((item) => (
              <TabsTrigger
                key={item.key}
                value={item.key}
                data-testid={`people-filter-${item.key}`}
              >
                <span>{t(item.labelKey)}</span>
                <span className="tabular-nums opacity-80">({filterCounts[item.key]})</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      ) : null}

      {rows.length === 0 ? (
        <EmptyState
          align="center"
          icon={<Users className="size-5" strokeWidth={1.75} />}
          title={t("people.emptyTitle")}
          detail={t("people.emptyBody")}
          className="people-list-empty"
        />
      ) : filteredRows.length === 0 ? (
        <EmptyState
          variant="filtered"
          align="center"
          icon={<Users className="size-5" strokeWidth={1.75} />}
          title={t("people.noResultsTitle")}
          detail={t("people.noResultsBody")}
          className="people-list-empty"
        />
      ) : (
        <div data-testid="people-list" className="people-directory__history">
          {letterGroups.map(([letter, groupRows]) => (
            <section key={letter} className="people-directory__letter-block">
              <div className="people-directory__letter">
                <span className="people-directory__letter-label">{letter}</span>
                <span className="people-directory__letter-rule" aria-hidden />
              </div>
              <ul className="people-directory__list">
                {groupRows.map((row) => (
                  <PeopleMobileRow
                    key={row.contact.id}
                    row={row}
                    statusLabel={listStatusLabel(row.connectionStatus)}
                    onOpenContact={() =>
                      navigateWithReturn(
                        navigate,
                        `/personal/people/${row.contact.id}`,
                        location,
                      )
                    }
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

    </section>
  );
}

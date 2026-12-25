import { Building2, Check, ChevronsUpDown, ClipboardList, ShoppingCart, Store, Warehouse } from "lucide-react";
import { Fragment, useMemo, useState } from "react";
import { DropdownMenu, MenuItem } from "@/components/ui/dropdown-menu";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { isWarehouseBranch } from "@/features/branches/branch-type";
import { useWorkplaces } from "@/features/shell/chrome/useWorkplaces";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import type { WorkingExperience } from "@/workspace/working-experience";
import type { WorkspaceDestination } from "@/workspace/workspace-destinations";
import { useWorkspace } from "@/workspace/WorkspaceProvider";

const ICONS: Record<WorkingExperience, typeof Store> = {
  manage_business: Building2,
  operations: ClipboardList,
  start_selling: ShoppingCart,
};

/** Where you are, and the way to somewhere else. The same control stands at the top of the sidebar and of a phone. */
export function WorkplaceMenu({ testId, rail = false }: { testId: string; rail?: boolean }) {
  const { t } = useI18n();
  const online = useBrowserOnline();
  const { boundWorkspace } = useWorkspace();
  const { places, isHere, refresh, go, moving } = useWorkplaces();
  const [open, setOpen] = useState(false);

  const branches = useMemo(() => {
    const byBranch = new Map<string, WorkspaceDestination[]>();
    for (const place of places) {
      if (!place.branchId) continue;
      byBranch.set(place.branchId, [...(byBranch.get(place.branchId) ?? []), place]);
    }
    return [...byBranch.values()];
  }, [places]);

  if (!boundWorkspace) return null;

  const experience = boundWorkspace.experience ?? "operations";
  const warehouse = isWarehouseBranch(boundWorkspace.branchType);
  const Here = experience === "operations" && warehouse ? Warehouse : ICONS[experience];
  const doing =
    experience === "manage_business"
      ? t("experience.manageBusiness")
      : experience === "start_selling"
        ? t("experience.startSelling")
        : t(warehouse ? "experience.warehouseOperations" : "experience.operations");
  const where = boundWorkspace.branchName ? `${doing} · ${boundWorkspace.branchName}` : doing;
  const canMove = places.some((place) => !isHere(place));

  const face = (
    <>
      <span className="bs-place-icon" aria-hidden>
        <Here key={experience} />
      </span>
      <span className="bs-place-words">
        <strong>{boundWorkspace.organizationDisplayName}</strong>
        <small>{where}</small>
      </span>
    </>
  );

  if (!canMove) {
    return (
      <div className={cn("bs-place", rail && "bs-place--rail")} data-testid={testId} title={where}>
        {face}
      </div>
    );
  }

  const option = (place: WorkspaceDestination) => {
    const here = isHere(place);
    const Icon = ICONS[place.experience];
    const label = t(place.labelKey);
    return (
      <MenuItem
        key={`${place.experience}:${place.branchId ?? "organization"}`}
        className="bs-way"
        data-testid={`${testId}-${place.experience}${place.branchId ? `-${place.branchId}` : ""}`}
        data-selected={here ? "true" : undefined}
        aria-current={here ? "true" : undefined}
        aria-label={place.branchName ? `${label}, ${place.branchName}` : label}
        disabled={moving || (!here && !online)}
        onSelect={() => {
          setOpen(false);
          if (!here) void go(place);
        }}
      >
        <Icon aria-hidden />
        <span>{label}</span>
        {here ? <Check className="bs-way-here" aria-hidden /> : null}
      </MenuItem>
    );
  };

  return (
    <DropdownMenu
      align="start"
      className="bs-place-anchor"
      menuClassName="ds bs-menu bs-ways"
      menuTransition="bs-pop"
      menuLabel={t("workspace.switch")}
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) refresh();
      }}
      trigger={({ id, expanded, controls, onClick, onKeyDown }) => (
        <button
          id={id}
          type="button"
          data-testid={testId}
          className={cn("bs-place bs-place--button", rail && "bs-place--rail")}
          aria-haspopup="menu"
          aria-expanded={expanded}
          aria-controls={controls}
          aria-label={`${boundWorkspace.organizationDisplayName}, ${where}. ${t("workspace.switch")}`}
          title={rail ? where : undefined}
          onClick={onClick}
          onKeyDown={onKeyDown}
        >
          {face}
          <ChevronsUpDown className="bs-place-open" aria-hidden />
        </button>
      )}
    >
      {places.filter((place) => !place.branchId).map(option)}
      {branches.map((ways) => (
        <Fragment key={ways[0].branchId}>
          <p className="bs-menu-title" role="presentation">
            {ways[0].branchName}
          </p>
          {ways.map(option)}
        </Fragment>
      ))}
      {online ? null : (
        <p className="bs-menu-note" role="presentation">
          {t("offline.requiredContextSwitch")}
        </p>
      )}
    </DropdownMenu>
  );
}

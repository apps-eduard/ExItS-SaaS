/**
 * Real scroll-end clearance for the true floating mobile dock.
 * Lives inside the PersonalShell primary scroller content flow (not a ::after,
 * not a reserved layout footer). Height is fixed from shared dock tokens so
 * short pages gain scroll extent and the last item can clear the expanded dock.
 */
export function PersonalShellDockClearance() {
  return (
    <div
      className="personal-shell__dock-clearance"
      data-testid="personal-shell-dock-clearance"
      aria-hidden="true"
    />
  );
}

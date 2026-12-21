import { AddExitsPersonSheet } from "@/features/personal/AddExitsPersonSheet";
import { AddLocalPersonDrawer } from "@/features/personal/AddLocalPersonDrawer";
import type { PersonCreateKind } from "@/features/personal/PersonFormPage";

export function AddPersonDialog({
  open,
  initialKind = null,
  linkPublicId = null,
  onOpenChange,
  onSwitchToExits,
  onSwitchToLocal: _onSwitchToLocal,
}: {
  open: boolean;
  initialKind?: PersonCreateKind | null;
  linkPublicId?: string | null;
  onOpenChange: (open: boolean) => void;
  onSwitchToExits?: () => void;
  onSwitchToLocal?: () => void;
}) {
  if (initialKind === "walkin") {
    return (
      <AddLocalPersonDrawer
        open={open}
        onClose={() => onOpenChange(false)}
        onSwitchToExits={onSwitchToExits}
      />
    );
  }

  // ExItS connect / default add path — Connect with people Form Sheet.
  return (
    <AddExitsPersonSheet
      open={open}
      onClose={() => onOpenChange(false)}
      linkPublicId={linkPublicId}
    />
  );
}

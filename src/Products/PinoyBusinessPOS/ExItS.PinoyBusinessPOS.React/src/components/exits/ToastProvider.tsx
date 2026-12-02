import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { Toast } from "@animate-ui/react/primitives/base-ui/toast";

const { createToastManager, useToastManager } = Toast;
import { getToastNavigate } from "@/components/exits/toast-navigation";
import { cn } from "@/lib/cn";
import {
  TOAST_GLOBAL_DEDUPE_MS,
  TOAST_GLOBAL_ERROR_MS,
  TOAST_GLOBAL_FUSE_GLOW_INTENSITY,
  TOAST_GLOBAL_FUSE_THICKNESS_PX,
  TOAST_GLOBAL_LIMIT,
  TOAST_GLOBAL_PROGRESS_APPEARANCE,
  TOAST_GLOBAL_SUCCESS_MS,
  TOAST_GLOBAL_UNDO_MS,
  TOAST_GLOBAL_WARNING_ACTION_MS,
  toastFuseGlowBlurPx,
  toastFuseThicknessPx,
  type ToastProgressAppearance,
} from "@/features/ui-standards/toast-global-default";
import "@/components/exits/exits-toast.css";

export type ToastTone = "success" | "info" | "warning" | "error";

/**
 * Toast action — link (`href`) and/or callback (`onClick`).
 * Prefer `onClick` for Undo / in-place actions; `href` for navigation.
 */
export type ToastAction = {
  label: string;
  href?: string;
  onClick?: () => void;
};

export type ToastPlacement = "corner" | "top" | "center";

export type ToastPayload = {
  title: string;
  description?: string;
  tone?: ToastTone;
  action?: ToastAction;
  placement?: ToastPlacement;
  /** Auto-dismiss duration. Defaults by tone / action (see toast-global-default). */
  durationMs?: number;
};

type ExitsToastData = {
  tone: ToastTone;
  action?: ToastAction;
  placement: ToastPlacement;
};

/** Studio / preview-only appearance — never writes production Preferences. */
export type ToastAppearancePreview = {
  progressAppearance: ToastProgressAppearance;
  fuseThicknessPx: number;
  glowIntensity: number;
};

export const TOAST_APPEARANCE_PRODUCTION_DEFAULT: ToastAppearancePreview = {
  progressAppearance: TOAST_GLOBAL_PROGRESS_APPEARANCE,
  fuseThicknessPx: TOAST_GLOBAL_FUSE_THICKNESS_PX,
  glowIntensity: TOAST_GLOBAL_FUSE_GLOW_INTENSITY,
};

/** @deprecated Prefer TOAST_GLOBAL_UNDO_MS — kept for existing imports. */
export const TOAST_UNDO_DISMISS_MS = TOAST_GLOBAL_UNDO_MS;

export type ExitsToastApi = {
  success: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
  warning: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  show: {
    (message: string, tone?: ToastTone): void;
    (payload: ToastPayload): void;
  };
};

type ToastContextValue = {
  /** @deprecated Prefer `toast.success|info|warning|error` — kept for existing callers. */
  showToast: {
    (message: string, tone?: ToastTone): void;
    (payload: ToastPayload): void;
  };
  toast: ExitsToastApi;
  /** Live appearance (production defaults unless Studio preview overrides). */
  appearance: ToastAppearancePreview;
  /**
   * Studio-only preview overrides. Pass `null` / omit fields to reset toward
   * production defaults. Does not persist Preferences.
   */
  setAppearancePreview: (
    next: Partial<ToastAppearancePreview> | null,
  ) => void;
};

type PlacementManagers = Record<ToastPlacement, ReturnType<typeof createToastManager>>;

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_ICONS = {
  success: CircleCheck,
  info: Info,
  warning: TriangleAlert,
  error: CircleAlert,
} as const;

/** Callback Undo / in-place action → protect against accidental dismiss. */
export function toastHasProtectedUndo(action?: ToastAction): boolean {
  return Boolean(action?.onClick);
}

function isToastPayload(value: string | ToastPayload): value is ToastPayload {
  return typeof value === "object" && value !== null && "title" in value;
}

function resolveTimeout(item: {
  tone: ToastTone;
  action?: ToastAction;
  durationMs?: number;
}): number {
  if (item.durationMs != null) {
    return item.durationMs;
  }
  if (item.tone === "warning" && item.action) {
    return TOAST_GLOBAL_WARNING_ACTION_MS;
  }
  if (item.action?.onClick) {
    return TOAST_GLOBAL_UNDO_MS;
  }
  if (item.tone === "error") {
    return TOAST_GLOBAL_ERROR_MS;
  }
  return TOAST_GLOBAL_SUCCESS_MS;
}

function appearanceCssVars(appearance: ToastAppearancePreview): CSSProperties {
  const thickness = toastFuseThicknessPx(appearance.fuseThicknessPx);
  const glow = toastFuseGlowBlurPx(appearance.glowIntensity);
  return {
    ["--exits-toast-fuse-thickness" as string]: `${thickness}px`,
    ["--exits-toast-fuse-glow" as string]: `${glow}px`,
  };
}

/**
 * Toast UI lives in ToastProvider, which wraps RouterProvider in AppProviders.
 * react-router `Link` requires Router context and crashes there — use a plain
 * anchor and SPA-navigate via ToastNavigateBridge when the router is mounted.
 */
function ToastActionControl({
  action,
  onActivate,
}: {
  action: ToastAction;
  onActivate: () => void;
}) {
  function onLinkClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey
    ) {
      return;
    }
    action.onClick?.();
    onActivate();
    if (!action.href) {
      event.preventDefault();
      return;
    }
    const navigate = getToastNavigate();
    if (!navigate) {
      return;
    }
    event.preventDefault();
    void navigate(action.href);
  }

  if (action.onClick && !action.href) {
    return (
      <button
        type="button"
        className="exits-toast__action"
        data-testid="exits-toast-action"
        onClick={() => {
          action.onClick?.();
          onActivate();
        }}
      >
        {action.label}
      </button>
    );
  }

  if (!action.href) {
    return null;
  }

  return (
    <a
      href={action.href}
      className="exits-toast__action"
      data-testid="exits-toast-action"
      onClick={onLinkClick}
    >
      {action.label}
    </a>
  );
}

function ExitsToastList({
  placement,
  appearance,
}: {
  placement: ToastPlacement;
  appearance: ToastAppearancePreview;
}) {
  const { toasts, close } = useToastManager<ExitsToastData>();
  const defaultSwipe =
    placement === "top" ? ("up" as const) : ("down" as const);
  const showProgress = appearance.progressAppearance !== "none";

  return (
    <>
      {toasts.map((toast) => {
        const tone = toast.data?.tone ?? (toast.type as ToastTone) ?? "success";
        const Icon = TOAST_ICONS[tone] ?? CircleCheck;
        const action = toast.data?.action;
        const useNativeAction = Boolean(action?.onClick && !action.href);
        const undoProtected = toastHasProtectedUndo(action);
        const swipeDirection = undoProtected
          ? ([] as ("up" | "down" | "left" | "right")[])
          : defaultSwipe;

        return (
          <Toast.Root
            key={toast.id}
            toast={toast}
            swipeDirection={swipeDirection}
            progressBar={showProgress}
            className={cn(
              "exits-toast",
              tone === "success" && "exits-toast--success",
              tone === "info" && "exits-toast--info",
              tone === "error" && "exits-toast--error",
              tone === "warning" && "exits-toast--warning",
            )}
            style={appearanceCssVars(appearance)}
            data-testid="exits-toast"
            data-tone={tone}
            data-placement={placement}
            data-progress={appearance.progressAppearance}
            data-undo-protected={undoProtected ? "true" : undefined}
          >
            <Toast.Content className="exits-toast__chrome">
              <span className="exits-toast__icon" data-slot="toast-icon" aria-hidden="true">
                <Icon className="exits-toast__glyph" strokeWidth={2} />
              </span>
              <div className="exits-toast__body">
                <Toast.Title className="exits-toast__title" />
                {toast.description ? (
                  <Toast.Description className="exits-toast__description" />
                ) : null}
              </div>
              {action && !useNativeAction ? (
                <ToastActionControl action={action} onActivate={() => close(toast.id)} />
              ) : null}
              {useNativeAction ? (
                <Toast.Action
                  className="exits-toast__action"
                  data-testid="exits-toast-action"
                />
              ) : null}
              {!undoProtected ? (
                <Toast.Close
                  className="exits-toast__close"
                  data-testid="exits-toast-close"
                  aria-label="Close"
                >
                  <X className="exits-toast__close-glyph" aria-hidden="true" strokeWidth={2} />
                </Toast.Close>
              ) : null}
            </Toast.Content>
          </Toast.Root>
        );
      })}
    </>
  );
}

function ToastStack({
  manager,
  placement,
  testId,
  appearance,
}: {
  manager: ReturnType<typeof createToastManager>;
  placement: ToastPlacement;
  testId: string;
  appearance: ToastAppearancePreview;
}) {
  const showProgress = appearance.progressAppearance !== "none";
  return (
    <Toast.Provider
      toastManager={manager}
      timeout={TOAST_GLOBAL_SUCCESS_MS}
      limit={TOAST_GLOBAL_LIMIT}
      progressBar={showProgress}
    >
      <Toast.Portal>
        <Toast.Viewport
          className={cn("exits-toast-viewport", `exits-toast-viewport--${placement}`)}
          data-testid={testId}
          style={appearanceCssVars(appearance)}
        >
          <ExitsToastList placement={placement} appearance={appearance} />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const managersRef = useRef<PlacementManagers | null>(null);
  if (!managersRef.current) {
    managersRef.current = {
      corner: createToastManager(),
      top: createToastManager(),
      center: createToastManager(),
    };
  }
  const managers = managersRef.current;
  const undoFiredRef = useRef(new Set<string>());
  const lastToastDedupeRef = useRef<{ key: string; at: number } | null>(null);
  const [appearance, setAppearance] = useState<ToastAppearancePreview>(
    TOAST_APPEARANCE_PRODUCTION_DEFAULT,
  );

  const setAppearancePreview = useCallback(
    (next: Partial<ToastAppearancePreview> | null) => {
      if (next == null) {
        setAppearance(TOAST_APPEARANCE_PRODUCTION_DEFAULT);
        return;
      }
      setAppearance((prev) => {
        const merged = { ...prev, ...next };
        return {
          progressAppearance:
            merged.progressAppearance ?? TOAST_GLOBAL_PROGRESS_APPEARANCE,
          fuseThicknessPx: toastFuseThicknessPx(
            merged.fuseThicknessPx ?? TOAST_GLOBAL_FUSE_THICKNESS_PX,
          ),
          glowIntensity: Math.min(
            1,
            Math.max(
              0,
              merged.glowIntensity ?? TOAST_GLOBAL_FUSE_GLOW_INTENSITY,
            ),
          ),
        };
      });
    },
    [],
  );

  const showToast = useCallback(
    (messageOrPayload: string | ToastPayload, tone: ToastTone = "success") => {
      const payload = isToastPayload(messageOrPayload)
        ? messageOrPayload
        : { title: messageOrPayload, tone };

      const resolvedTone = payload.tone ?? tone;
      const placement = payload.placement ?? "corner";
      const action = payload.action;
      const timeout = resolveTimeout({
        tone: resolvedTone,
        action,
        durationMs: payload.durationMs,
      });

      const dedupeKey = `${resolvedTone}|${payload.title}|${payload.description ?? ""}|${placement}`;
      const now = Date.now();
      const last = lastToastDedupeRef.current;
      if (last && last.key === dedupeKey && now - last.at < TOAST_GLOBAL_DEDUPE_MS) {
        return;
      }
      lastToastDedupeRef.current = { key: dedupeKey, at: now };

      const manager = managers[placement];
      let toastId = "";
      toastId = manager.add({
        title: payload.title,
        description: payload.description,
        type: resolvedTone,
        timeout,
        priority: resolvedTone === "error" ? "high" : "low",
        data: {
          tone: resolvedTone,
          action,
          placement,
        } satisfies ExitsToastData,
        ...(action?.onClick && !action.href
          ? {
              actionProps: {
                children: action.label,
                onClick: () => {
                  if (undoFiredRef.current.has(toastId)) return;
                  undoFiredRef.current.add(toastId);
                  action.onClick?.();
                  manager.close(toastId);
                },
              },
            }
          : {}),
      });
    },
    [managers],
  );

  const toastApi = useMemo<ExitsToastApi>(
    () => ({
      success: (title, description) => showToast({ title, description, tone: "success" }),
      info: (title, description) => showToast({ title, description, tone: "info" }),
      warning: (title, description) => showToast({ title, description, tone: "warning" }),
      error: (title, description) => showToast({ title, description, tone: "error" }),
      show: showToast,
    }),
    [showToast],
  );

  const value = useMemo(
    () => ({
      showToast,
      toast: toastApi,
      appearance,
      setAppearancePreview,
    }),
    [showToast, toastApi, appearance, setAppearancePreview],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastStack
        manager={managers.corner}
        placement="corner"
        testId="exits-toast-region"
        appearance={appearance}
      />
      <ToastStack
        manager={managers.top}
        placement="top"
        testId="exits-toast-region-top"
        appearance={appearance}
      />
      <ToastStack
        manager={managers.center}
        placement="center"
        testId="exits-toast-region-center"
        appearance={appearance}
      />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}

/** Canonical toast helpers — same as `useToast().toast`. */
export function useExitsToast(): ExitsToastApi {
  return useToast().toast;
}

/** Studio preview appearance controls (does not persist Preferences). */
export function useToastAppearancePreview(): {
  appearance: ToastAppearancePreview;
  setAppearancePreview: ToastContextValue["setAppearancePreview"];
} {
  const { appearance, setAppearancePreview } = useToast();
  return { appearance, setAppearancePreview };
}

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { Toast } from "@animate-ui/react/primitives/base-ui/toast";

const { createToastManager, useToastManager } = Toast;
import { getToastNavigate } from "@/components/exits/toast-navigation";
import { cn } from "@/lib/cn";
import {
  TOAST_GLOBAL_ERROR_MS,
  TOAST_GLOBAL_LIMIT,
  TOAST_GLOBAL_SUCCESS_MS,
  TOAST_GLOBAL_UNDO_MS,
  TOAST_GLOBAL_WARNING_ACTION_MS,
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
};

type PlacementManagers = Record<ToastPlacement, ReturnType<typeof createToastManager>>;

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_ICONS = {
  success: CircleCheck,
  info: Info,
  warning: TriangleAlert,
  error: CircleAlert,
} as const;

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

function ExitsToastList({ placement }: { placement: ToastPlacement }) {
  const { toasts, close } = useToastManager<ExitsToastData>();
  const swipeDirection =
    placement === "top" ? ("up" as const) : ("down" as const);

  return (
    <>
      {toasts.map((toast) => {
        const tone = toast.data?.tone ?? (toast.type as ToastTone) ?? "success";
        const Icon = TOAST_ICONS[tone] ?? CircleCheck;
        const action = toast.data?.action;
        const useNativeAction = Boolean(action?.onClick && !action.href);

        return (
          <Toast.Root
            key={toast.id}
            toast={toast}
            swipeDirection={swipeDirection}
            className={cn(
              "exits-toast",
              tone === "success" && "exits-toast--success",
              tone === "info" && "exits-toast--info",
              tone === "error" && "exits-toast--error",
              tone === "warning" && "exits-toast--warning",
            )}
            data-testid="exits-toast"
            data-tone={tone}
            data-placement={placement}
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
                {action && !useNativeAction ? (
                  <ToastActionControl action={action} onActivate={() => close(toast.id)} />
                ) : null}
                {useNativeAction ? (
                  <Toast.Action
                    className="exits-toast__action"
                    data-testid="exits-toast-action"
                  />
                ) : null}
              </div>
              <Toast.Close
                className="exits-toast__close"
                data-testid="exits-toast-close"
                aria-label="Close"
              >
                <X className="exits-toast__close-glyph" aria-hidden="true" strokeWidth={2} />
              </Toast.Close>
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
}: {
  manager: ReturnType<typeof createToastManager>;
  placement: ToastPlacement;
  testId: string;
}) {
  return (
    <Toast.Provider
      toastManager={manager}
      timeout={TOAST_GLOBAL_SUCCESS_MS}
      limit={TOAST_GLOBAL_LIMIT}
      progressBar
    >
      <Toast.Portal>
        <Toast.Viewport
          className={cn("exits-toast-viewport", `exits-toast-viewport--${placement}`)}
          data-testid={testId}
        >
          <ExitsToastList placement={placement} />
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

  const value = useMemo(() => ({ showToast, toast: toastApi }), [showToast, toastApi]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastStack manager={managers.corner} placement="corner" testId="exits-toast-region" />
      <ToastStack manager={managers.top} placement="top" testId="exits-toast-region-top" />
      <ToastStack
        manager={managers.center}
        placement="center"
        testId="exits-toast-region-center"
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

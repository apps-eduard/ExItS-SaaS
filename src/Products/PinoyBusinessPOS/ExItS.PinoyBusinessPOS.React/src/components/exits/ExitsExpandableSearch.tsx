import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { Search, X } from "lucide-react";
import {
  EXPANDABLE_SEARCH_GLOBAL_COLLAPSED_WIDTH,
  EXPANDABLE_SEARCH_GLOBAL_EXPAND_ON_FOCUS,
  EXPANDABLE_SEARCH_GLOBAL_EXPANDED_WIDTH,
  EXPANDABLE_SEARCH_GLOBAL_SHAPE,
} from "@/features/ui-standards/expandable-search-global-default";
import { SEARCH_CLEAR_GLOBAL_STROKE } from "@/features/ui-standards/search-clear-global-default";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { cn } from "@/lib/cn";
import "@/components/exits/exits-expandable-search.css";

export type ExitsExpandableSearchProps = {
  /** Controlled query string. */
  value: string;
  onValueChange: (value: string) => void;
  /** Collapsed trigger label. Default "Search". */
  label?: string;
  /** Expanded input placeholder. */
  placeholder?: string;
  /** Accessible name for the input. Defaults to label. */
  searchAriaLabel?: string;
  clearAriaLabel?: string;
  closeAriaLabel?: string;
  /**
   * Collapsed width (CSS length).
   * Global default: `fit-content` (Utang). Toolbar hosts (To-do) pass `100%` for equal slots.
   */
  collapsedWidth?: string | number;
  /**
   * Expanded surface width (CSS length).
   * Global default: `100%` of the host slot.
   */
  expandedWidth?: string | number;
  /**
   * Surface corner shape. Global default: `auto` (Preferences Field radius).
   * Soft / Pill only when the user explicitly requests a Custom override.
   */
  shape?: "auto" | "pill" | "soft";
  /** Uncontrolled initial expanded state. */
  defaultExpanded?: boolean;
  /** Controlled expanded state. */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Optional debounce for `onValueChange` (ms). 0 = immediate. */
  debounceMs?: number;
  disabled?: boolean;
  className?: string;
  id?: string;
  /** Isolates Motion layoutIds when multiple instances share a page. */
  layoutGroupId?: string;
  "data-testid"?: string;
};

/**
 * Shared expandable search — Auto Field radius global default.
 * Collapsed content-sized → focus/click morphs to field+clear (240ms / 200ms).
 */
export function ExitsExpandableSearch({
  value,
  onValueChange,
  label = "Search",
  placeholder = "Search…",
  searchAriaLabel,
  clearAriaLabel = "Clear search",
  closeAriaLabel = "Close search",
  collapsedWidth = EXPANDABLE_SEARCH_GLOBAL_COLLAPSED_WIDTH,
  expandedWidth = EXPANDABLE_SEARCH_GLOBAL_EXPANDED_WIDTH,
  shape = EXPANDABLE_SEARCH_GLOBAL_SHAPE,
  defaultExpanded = false,
  expanded: expandedProp,
  onExpandedChange,
  debounceMs = 0,
  disabled = false,
  className,
  id: idProp,
  layoutGroupId,
  "data-testid": testId = "exits-expandable-search",
}: ExitsExpandableSearchProps) {
  const reactId = useId();
  const uid = (layoutGroupId ?? idProp ?? reactId).replace(/:/g, "");
  const fieldId = idProp ?? `${uid}-field`;
  const osReduce = useReducedMotion();
  const reduceMotion = Boolean(osReduce);

  const [uncontrolledExpanded, setUncontrolledExpanded] = useState(defaultExpanded);
  const expanded = expandedProp ?? uncontrolledExpanded;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const suppressFocusExpandRef = useRef(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (debounceMs <= 0) {
      return;
    }
    if (draft === value) {
      return;
    }
    const handle = window.setTimeout(() => onValueChange(draft), debounceMs);
    return () => window.clearTimeout(handle);
  }, [debounceMs, draft, onValueChange, value]);

  function setExpanded(next: boolean) {
    if (expandedProp === undefined) {
      setUncontrolledExpanded(next);
    }
    onExpandedChange?.(next);
  }

  useEffect(() => {
    if (!expanded || disabled) {
      return;
    }
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(id);
  }, [expanded, disabled]);

  function expand() {
    if (disabled) return;
    setExpanded(true);
  }

  function collapse() {
    // Restoring focus to the trigger must not immediately re-expand.
    suppressFocusExpandRef.current = true;
    setExpanded(false);
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
      window.requestAnimationFrame(() => {
        suppressFocusExpandRef.current = false;
      });
    });
  }

  function onTriggerFocus() {
    if (!EXPANDABLE_SEARCH_GLOBAL_EXPAND_ON_FOCUS) return;
    if (suppressFocusExpandRef.current || disabled) return;
    expand();
  }

  function clearOrClose() {
    if (value.trim().length > 0 || draft.trim().length > 0) {
      setDraft("");
      onValueChange("");
      inputRef.current?.focus();
      return;
    }
    collapse();
  }

  function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      clearOrClose();
    }
  }

  function onChangeValue(next: string) {
    setDraft(next);
    if (debounceMs <= 0) {
      onValueChange(next);
    }
  }

  const resolvedWidth = expanded ? expandedWidth : collapsedWidth;
  const widthStyle: CSSProperties = {
    width: typeof resolvedWidth === "number" ? `${resolvedWidth}px` : resolvedWidth,
  };

  const layoutTransition = reduceMotion
    ? { duration: 0 }
    : expanded
      ? exitsTween.expandableSearchExpand
      : exitsTween.expandableSearchCollapse;

  const fadeTransition = reduceMotion
    ? { duration: 0 }
    : expanded
      ? { duration: 0.18, ease: exitsTween.expandableSearchExpand.ease }
      : { duration: 0.14, ease: exitsTween.expandableSearchCollapse.ease };

  const liveValue = debounceMs > 0 ? draft : value;
  const icon = (
    <motion.span
      className="exits-expandable-search__icon-slot"
      layout={!reduceMotion ? "position" : false}
      layoutId={`exits-expandable-search-icon-${uid}`}
      transition={layoutTransition}
      aria-hidden
    >
      <Search className="exits-expandable-search__icon" strokeWidth={2} aria-hidden />
    </motion.span>
  );

  return (
    <LayoutGroup id={`exits-expandable-search-${uid}`}>
      <div
        className={cn(
          "exits-expandable-search",
          expanded && "exits-expandable-search--expanded",
          disabled && "exits-expandable-search--disabled",
          className,
        )}
        data-testid={testId}
        data-expanded={expanded ? "true" : "false"}
        data-shape={shape}
        style={widthStyle}
      >
        <motion.div
          className="exits-expandable-search__surface"
          layout={!reduceMotion ? "size" : false}
          layoutId={`exits-expandable-search-surface-${uid}`}
          transition={layoutTransition}
          data-testid={`${testId}-surface`}
          data-focus-motion="signature-accent-edge"
        >
          {expanded ? (
            <>
              {icon}
              <motion.input
                key="input"
                ref={inputRef}
                id={fieldId}
                type="search"
                className="exits-expandable-search__input"
                value={liveValue}
                placeholder={placeholder}
                aria-label={searchAriaLabel ?? label}
                disabled={disabled}
                data-testid={`${testId}-input`}
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={fadeTransition}
                onChange={(event) => onChangeValue(event.target.value)}
                onKeyDown={onInputKeyDown}
              />
              <motion.button
                key="clear"
                type="button"
                className="exits-expandable-search__clear"
                data-testid={`${testId}-clear`}
                aria-label={liveValue.trim().length > 0 ? clearAriaLabel : closeAriaLabel}
                disabled={disabled}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={fadeTransition}
                onClick={clearOrClose}
              >
                <X
                  className="exits-expandable-search__clear-icon"
                  strokeWidth={SEARCH_CLEAR_GLOBAL_STROKE}
                  aria-hidden
                />
              </motion.button>
            </>
          ) : (
            <motion.button
              key="trigger"
              ref={triggerRef}
              type="button"
              className="exits-expandable-search__trigger"
              data-testid={`${testId}-open`}
              aria-expanded={false}
              aria-controls={fieldId}
              disabled={disabled}
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={fadeTransition}
              onClick={expand}
              onFocus={onTriggerFocus}
            >
              {icon}
              <span className="exits-expandable-search__label">{label}</span>
            </motion.button>
          )}
        </motion.div>
      </div>
    </LayoutGroup>
  );
}

import { useId, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  exitsTaskColorFromId,
  EXITS_TASK_COLOR_HEX,
  type ExitsTaskColorId,
} from "@/lib/design-system/exits-task-colors";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import {
  EXITS_TODO_CHECK_S,
  EXITS_TODO_FILL_S,
} from "@/components/exits/todo/exits-todo-motion";
import { cn } from "@/lib/utils";
import "@/components/exits/todo/exits-animated-task.css";

export type ExitsAnimatedTaskCheckboxProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Stable task id — drives decorative color when `color` omitted. */
  taskId: string;
  color?: ExitsTaskColorId;
  disabled?: boolean;
  busy?: boolean;
  label: string;
  className?: string;
  testId?: string;
  forceReducedMotion?: boolean;
};

/**
 * Shared animated To-do checkbox — Motion fill + SVG checkmark pathLength draw.
 * One implementation for Home, full To-do, and Design Studio.
 */
export function ExitsAnimatedTaskCheckbox({
  checked,
  onCheckedChange,
  taskId,
  color,
  disabled,
  busy,
  label,
  className,
  testId,
  forceReducedMotion,
}: ExitsAnimatedTaskCheckboxProps) {
  const reactId = useId();
  const reduceMotionHook = useReducedMotion();
  const reduceMotion = Boolean(forceReducedMotion || reduceMotionHook);
  const colorId = color ?? exitsTaskColorFromId(taskId);
  const hex = EXITS_TASK_COLOR_HEX[colorId];

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      aria-busy={busy || undefined}
      disabled={disabled || busy}
      data-state={checked ? "checked" : "unchecked"}
      data-color={colorId}
      data-reduced-motion={reduceMotion ? "true" : undefined}
      data-testid={testId}
      className={cn("exits-task-check", className)}
      style={{ "--exits-task-color": hex } as CSSProperties}
      onClick={() => onCheckedChange(!checked)}
    >
      <motion.span
        className="exits-task-check__box"
        aria-hidden
        initial={false}
        animate={
          checked
            ? { backgroundColor: hex, borderColor: hex }
            : { backgroundColor: "rgba(0,0,0,0)", borderColor: hex }
        }
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: EXITS_TODO_FILL_S, ease: exitsTween.fast.ease }
        }
      >
        <motion.svg
          className="exits-task-check__mark"
          viewBox="0 0 14 14"
          aria-hidden
          initial={false}
        >
          <motion.path
            className="exits-task-check__mark-path"
            d="M2.5 7.2 L5.6 10.2 L11.5 3.6"
            pathLength={1}
            initial={false}
            animate={
              checked
                ? { pathLength: 1, opacity: 1 }
                : { pathLength: 0, opacity: 0 }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : {
                    pathLength: {
                      duration: EXITS_TODO_CHECK_S,
                      ease: exitsTween.normal.ease,
                    },
                    opacity: { duration: EXITS_TODO_FILL_S },
                  }
            }
          />
        </motion.svg>
      </motion.span>
      <span id={reactId} className="sr-only">
        {label}
      </span>
    </button>
  );
}

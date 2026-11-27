import type { CSSProperties, ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import {
  exitsTaskColorFromId,
  EXITS_TASK_COLOR_HEX,
  type ExitsTaskColorId,
} from "@/lib/design-system/exits-task-colors";
import { cn } from "@/lib/utils";
import "@/components/exits/todo/exits-animated-task.css";

export type ExitsAnimatedTaskTitleProps = {
  taskId: string;
  completed: boolean;
  color?: ExitsTaskColorId;
  children: ReactNode;
  className?: string;
  testId?: string;
  forceReducedMotion?: boolean;
};

/**
 * Task title with colored left→right strikethrough (background-size, wraps safely).
 */
export function ExitsAnimatedTaskTitle({
  taskId,
  completed,
  color,
  children,
  className,
  testId,
  forceReducedMotion,
}: ExitsAnimatedTaskTitleProps) {
  const reduceMotionHook = useReducedMotion();
  const reduceMotion = Boolean(forceReducedMotion || reduceMotionHook);
  const colorId = color ?? exitsTaskColorFromId(taskId);
  const hex = EXITS_TASK_COLOR_HEX[colorId];

  return (
    <span
      className={cn("exits-task-title", className)}
      data-completed={completed ? "true" : "false"}
      data-color={colorId}
      data-reduced-motion={reduceMotion ? "true" : undefined}
      data-testid={testId}
      style={{ "--exits-task-color": hex } as CSSProperties}
    >
      {children}
    </span>
  );
}

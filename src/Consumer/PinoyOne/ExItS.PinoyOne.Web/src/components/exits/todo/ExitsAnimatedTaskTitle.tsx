import type { CSSProperties, ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  exitsTaskColorFromId,
  EXITS_TASK_COLOR_HEX,
  type ExitsTaskColorId,
} from "@/lib/design-system/exits-task-colors";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { EXITS_TODO_STRIKE_S } from "@/components/exits/todo/exits-todo-motion";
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
 * Task title with Motion colored left→right strikethrough (background-size, title width).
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
    <motion.span
      className={cn("exits-task-title", className)}
      data-completed={completed ? "true" : "false"}
      data-color={colorId}
      data-reduced-motion={reduceMotion ? "true" : undefined}
      data-testid={testId}
      style={
        {
          "--exits-task-color": hex,
          backgroundImage: `linear-gradient(${hex}, ${hex})`,
          backgroundPosition: "0 0.62em",
          backgroundRepeat: "no-repeat",
        } as CSSProperties
      }
      initial={false}
      animate={{
        backgroundSize: completed ? "100% 2px" : "0% 2px",
        color: completed
          ? "var(--exs-muted-foreground, var(--muted-foreground))"
          : "currentColor",
      }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : {
              backgroundSize: {
                duration: EXITS_TODO_STRIKE_S,
                ease: exitsTween.normal.ease,
              },
              color: {
                duration: exitsTween.normal.duration,
                ease: exitsTween.normal.ease,
              },
            }
      }
    >
      {children}
    </motion.span>
  );
}

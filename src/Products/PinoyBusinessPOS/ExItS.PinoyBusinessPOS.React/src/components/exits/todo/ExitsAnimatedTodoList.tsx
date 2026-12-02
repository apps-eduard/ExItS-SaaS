import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { EXITS_TODO_EXIT_S } from "@/components/exits/todo/exits-todo-motion";
import { cn } from "@/lib/utils";

export type ExitsAnimatedTodoListProps = {
  children: ReactNode;
  className?: string;
  testId?: string;
  /** When false, skip layout animations (still runs enter/exit). Default true. */
  layout?: boolean;
};

/**
 * Shared Motion list shell — AnimatePresence for insert/remove across Home, hub, Studio.
 */
export function ExitsAnimatedTodoList({
  children,
  className,
  testId,
  layout = true,
}: ExitsAnimatedTodoListProps) {
  void layout;
  return (
    <ul
      className={cn("exits-animated-todo-list", className)}
      data-testid={testId}
    >
      <AnimatePresence initial={false}>{children}</AnimatePresence>
    </ul>
  );
}

export type ExitsAnimatedTodoListItemProps = {
  id: string;
  children: ReactNode;
  className?: string;
  testId?: string;
  layout?: boolean;
  forceReducedMotion?: boolean;
  /** Fires after AnimatePresence finishes exit and unmounts this item. */
  onExited?: (id: string) => void;
};

export function ExitsAnimatedTodoListItem({
  id,
  children,
  className,
  testId,
  layout = true,
  forceReducedMotion,
  onExited,
}: ExitsAnimatedTodoListItemProps) {
  const reduceMotionHook = useReducedMotion();
  const reduceMotion = Boolean(forceReducedMotion || reduceMotionHook);
  const onExitedRef = useRef(onExited);
  onExitedRef.current = onExited;

  useEffect(
    () => () => {
      onExitedRef.current?.(id);
    },
    [id],
  );

  return (
    <motion.li
      key={id}
      layout={layout && !reduceMotion}
      className={cn("exits-animated-todo-list__item", className)}
      data-testid={testId}
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={
        reduceMotion
          ? { opacity: 0 }
          : { opacity: 0, height: 0, marginBottom: 0, overflow: "hidden" }
      }
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: EXITS_TODO_EXIT_S, ease: exitsTween.normal.ease }
      }
    >
      {children}
    </motion.li>
  );
}

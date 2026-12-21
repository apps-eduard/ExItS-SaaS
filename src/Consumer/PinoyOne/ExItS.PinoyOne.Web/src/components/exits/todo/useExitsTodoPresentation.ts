import { useCallback, useEffect, useRef, useState } from "react";
import { EXITS_TODO_FEEDBACK_MS } from "@/components/exits/todo/exits-todo-motion";

export type ExitsTodoPresentationPhase = "feedback" | "exiting";

type Entry = {
  /** Optimistic visual completed (checkbox + strikethrough). */
  completed: boolean;
  phase: ExitsTodoPresentationPhase;
  /** Bumps on each intent so stale timers cannot apply. */
  gen: number;
  /** Row snapshot so the item stays mountable after server filter drops it. */
  snapshot?: unknown;
};

export type ExitsTodoPresentationOptions = {
  reduceMotion?: boolean;
};

/**
 * Temporary presentation state for To-do complete/undo animations.
 * Server persistence and query invalidation stay independent; this only
 * keeps rows mounted and drives optimistic checked visuals until Motion exits.
 */
export function useExitsTodoPresentation(options: ExitsTodoPresentationOptions = {}) {
  const reduceMotion = Boolean(options.reduceMotion);
  const [entries, setEntries] = useState<Record<string, Entry>>({});
  const timersRef = useRef<Map<string, number>>(new Map());
  const genRef = useRef<Map<string, number>>(new Map());

  const clearTimer = useCallback((id: string) => {
    const handle = timersRef.current.get(id);
    if (handle != null) {
      window.clearTimeout(handle);
      timersRef.current.delete(id);
    }
  }, []);

  useEffect(
    () => () => {
      for (const handle of timersRef.current.values()) {
        window.clearTimeout(handle);
      }
      timersRef.current.clear();
    },
    [],
  );

  const nextGen = useCallback((id: string) => {
    const gen = (genRef.current.get(id) ?? 0) + 1;
    genRef.current.set(id, gen);
    return gen;
  }, []);

  const scheduleDepart = useCallback(
    (id: string, gen: number) => {
      clearTimer(id);
      const delay = reduceMotion ? 0 : EXITS_TODO_FEEDBACK_MS;
      const handle = window.setTimeout(() => {
        setEntries((prev) => {
          const current = prev[id];
          if (!current || current.gen !== gen || current.phase !== "feedback") {
            return prev;
          }
          return { ...prev, [id]: { ...current, phase: "exiting" } };
        });
      }, delay);
      timersRef.current.set(id, handle);
    },
    [clearTimer, reduceMotion],
  );

  const visualCompleted = useCallback(
    (id: string, serverCompleted: boolean) => {
      const entry = entries[id];
      if (entry) {
        return entry.completed;
      }
      return serverCompleted;
    },
    [entries],
  );

  const isHeld = useCallback(
    (id: string) => entries[id]?.phase === "feedback",
    [entries],
  );

  const isDeparting = useCallback(
    (id: string) => entries[id]?.phase === "exiting",
    [entries],
  );

  /**
   * Merge server-filtered rows with presentation holds.
   * - Drop `exiting` ids so AnimatePresence can play exit.
   * - Re-attach `feedback` ids that invalidation already removed from the filter.
   */
  const mergeVisible = useCallback(
    <T extends { id: string }>(serverVisible: T[], allItems: T[] = []): T[] => {
      const byId = new Map(allItems.map((item) => [item.id, item]));
      const seen = new Set<string>();
      const result: T[] = [];

      for (const item of serverVisible) {
        if (isDeparting(item.id)) {
          continue;
        }
        result.push(item);
        seen.add(item.id);
      }

      for (const [id, entry] of Object.entries(entries)) {
        if (entry.phase !== "feedback" || seen.has(id)) {
          continue;
        }
        const held =
          byId.get(id) ??
          (entry.snapshot &&
          typeof entry.snapshot === "object" &&
          entry.snapshot !== null &&
          "id" in entry.snapshot
            ? (entry.snapshot as T)
            : undefined);
        if (held) {
          result.push(held);
          seen.add(id);
        }
      }

      return result;
    },
    [entries, isDeparting],
  );

  const beginComplete = useCallback(
    (id: string, options?: { willLeaveList?: boolean; snapshot?: unknown }) => {
      const willLeaveList = options?.willLeaveList !== false;
      const gen = nextGen(id);
      clearTimer(id);
      setEntries((prev) => ({
        ...prev,
        [id]: {
          completed: true,
          phase: "feedback",
          gen,
          snapshot: options?.snapshot,
        },
      }));
      if (willLeaveList) {
        scheduleDepart(id, gen);
      } else {
        // Stay in list (e.g. "All" tab) — clear presentation after feedback settles.
        const delay = reduceMotion ? 0 : EXITS_TODO_FEEDBACK_MS;
        const handle = window.setTimeout(() => {
          setEntries((prev) => {
            const current = prev[id];
            if (!current || current.gen !== gen) {
              return prev;
            }
            const next = { ...prev };
            delete next[id];
            return next;
          });
        }, delay);
        timersRef.current.set(id, handle);
      }
    },
    [clearTimer, nextGen, reduceMotion, scheduleDepart],
  );

  const beginReopen = useCallback(
    (id: string, options?: { willLeaveList?: boolean; snapshot?: unknown }) => {
      const willLeaveList = Boolean(options?.willLeaveList);
      const gen = nextGen(id);
      clearTimer(id);
      setEntries((prev) => ({
        ...prev,
        [id]: {
          completed: false,
          phase: "feedback",
          gen,
          snapshot: options?.snapshot,
        },
      }));
      if (willLeaveList) {
        scheduleDepart(id, gen);
      } else {
        const delay = reduceMotion ? 0 : EXITS_TODO_FEEDBACK_MS;
        const handle = window.setTimeout(() => {
          setEntries((prev) => {
            const current = prev[id];
            if (!current || current.gen !== gen) {
              return prev;
            }
            const next = { ...prev };
            delete next[id];
            return next;
          });
        }, delay);
        timersRef.current.set(id, handle);
      }
    },
    [clearTimer, nextGen, reduceMotion, scheduleDepart],
  );

  /** Exit without flipping the checkbox (cancel / delete). */
  const beginExit = useCallback(
    (
      id: string,
      options?: { completed?: boolean; snapshot?: unknown },
    ) => {
      const gen = nextGen(id);
      clearTimer(id);
      setEntries((prev) => ({
        ...prev,
        [id]: {
          completed: Boolean(options?.completed),
          phase: "feedback",
          gen,
          snapshot: options?.snapshot,
        },
      }));
      scheduleDepart(id, gen);
    },
    [clearTimer, nextGen, scheduleDepart],
  );

  const rollback = useCallback(
    (id: string, serverCompleted: boolean) => {
      clearTimer(id);
      nextGen(id);
      setEntries((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      void serverCompleted;
    },
    [clearTimer, nextGen],
  );

  const onExited = useCallback(
    (id: string) => {
      // Only clear after a real exit — ignore Strict Mode remount cleanups during feedback.
      setEntries((prev) => {
        if (prev[id]?.phase !== "exiting") {
          return prev;
        }
        clearTimer(id);
        const next = { ...prev };
        delete next[id];
        return next;
      });
    },
    [clearTimer],
  );

  return {
    visualCompleted,
    isHeld,
    isDeparting,
    mergeVisible,
    beginComplete,
    beginReopen,
    beginExit,
    rollback,
    onExited,
  };
}

export type ExitsTodoPresentation = ReturnType<typeof useExitsTodoPresentation>;

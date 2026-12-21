import type { PersonalTodoDto } from "@/api/platform/personal-todo-client";
import type { PersonalLocalStoreHandle } from "@/features/personal/local-store/personal-local-store";

/** Web has no Personal LocalStore; see personal-local-store.ts. Reads are empty, writes no-op. */

export type CachedPersonalTodo = PersonalTodoDto & {
  origin: "Server" | "Local";
  serverId: string | null;
  /** True while a local create, edit, or transition is still queued. */
  pendingLocalChange: boolean;
};

export type PersonalTodoTransition = "complete" | "reopen" | "cancel";

export const cachePersonalTodos: (
  db: PersonalLocalStoreHandle,
  scopeBinding: string,
  todos: ReadonlyArray<PersonalTodoDto>,
) => Promise<void> = async () => {};

export const cachePersonalTodo: (
  db: PersonalLocalStoreHandle,
  scopeBinding: string,
  todo: PersonalTodoDto,
) => Promise<void> = async () => {};

export const removeCachedPersonalTodo: (
  db: PersonalLocalStoreHandle,
  todoId: string,
) => Promise<void> = async () => {};

export const listCachedPersonalTodos: (
  db: PersonalLocalStoreHandle,
  scopeBinding: string,
) => Promise<CachedPersonalTodo[]> = async () => [];

export const getCachedPersonalTodo: (
  db: PersonalLocalStoreHandle,
  scopeBinding: string,
  todoId: string,
) => Promise<CachedPersonalTodo | null> = async () => null;

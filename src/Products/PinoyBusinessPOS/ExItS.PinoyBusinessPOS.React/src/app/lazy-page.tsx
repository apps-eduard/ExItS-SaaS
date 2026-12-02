import { lazy, type ComponentType } from "react";

/**
 * Lazy-load a named page/export. Keeps route trees out of the sign-in critical path.
 */
export function lazyNamed<TModule extends Record<string, unknown>>(
  loader: () => Promise<TModule>,
  exportName: keyof TModule & string,
) {
  return lazy(async () => {
    const module = await loader();
    const Comp = module[exportName];
    if (typeof Comp !== "function") {
      throw new Error(`lazyNamed: export "${exportName}" is not a component`);
    }
    // Props vary per page; route JSX supplies the real prop types at call sites.
    return { default: Comp as ComponentType<any> };
  });
}

/** Class namespace for shared sidebar brand/group primitives. */
export type SidebarChrome = "admin" | "personal";

export function sidebarChromePrefix(chrome: SidebarChrome): "admin-sidebar" | "personal-sidebar" {
  return chrome === "personal" ? "personal-sidebar" : "admin-sidebar";
}

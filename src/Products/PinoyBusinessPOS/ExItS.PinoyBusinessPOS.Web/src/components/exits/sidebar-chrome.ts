/** Class namespace for shared sidebar brand/group primitives. */
export type SidebarChrome = "admin";

export function sidebarChromePrefix(_chrome: SidebarChrome): "admin-sidebar" {
  return "admin-sidebar";
}

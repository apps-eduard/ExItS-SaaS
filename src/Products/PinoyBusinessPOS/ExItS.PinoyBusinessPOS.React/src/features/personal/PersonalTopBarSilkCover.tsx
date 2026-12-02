import { useLayoutEffect, useRef } from "react";
import { ExitsSignatureBackground } from "@/components/exits/signature-background";

/**
 * Synchronized Silk Ribbon cover for PersonalTopBar.
 * Clones shell silk geometry (crystal-screen absolute fill) clipped to the TopBar —
 * opaque coverage without restarting or shifting the ribbon pattern.
 */
export function PersonalTopBarSilkCover() {
  const coverRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const cover = coverRef.current;
    if (!cover) return;

    const crystal = cover.closest(".personal-crystal-screen") as HTMLElement | null;
    if (!crystal) return;

    const sync = () => {
      const crystalBox = crystal.getBoundingClientRect();
      const coverBox = cover.getBoundingClientRect();
      cover.style.setProperty("--silk-sync-x", `${crystalBox.left - coverBox.left}px`);
      cover.style.setProperty("--silk-sync-y", `${crystalBox.top - coverBox.top}px`);
      cover.style.setProperty("--silk-sync-w", `${crystalBox.width}px`);
      cover.style.setProperty("--silk-sync-h", `${crystalBox.height}px`);
    };

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(crystal);
    observer.observe(cover);
    window.addEventListener("resize", sync);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, []);

  return (
    <div
      ref={coverRef}
      className="personal-top-bar__silk-cover"
      aria-hidden="true"
      data-testid="personal-top-bar-silk-cover"
    >
      <ExitsSignatureBackground
        className="exits-signature-background--topbar-sync"
        testId="personal-top-bar-silk-sync"
      />
    </div>
  );
}

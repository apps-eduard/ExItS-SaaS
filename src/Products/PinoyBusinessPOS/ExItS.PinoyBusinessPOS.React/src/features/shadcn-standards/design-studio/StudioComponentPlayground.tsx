import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { Copy } from "lucide-react";
import { useExitsToast } from "@/components/exits/ToastProvider";
import { Button } from "@/components/shadcn/button";
import { copyUiSnippet } from "@/features/ui-standards/copyUiSnippet";
import type { StudioComponentPanel } from "@/features/shadcn-standards/design-studio/studio-component-nav";
import "@/features/shadcn-standards/design-studio/studio-playground.css";

export type StudioGalleryItem = {
  id: string;
  caption: string;
  span?: 1 | 2;
  node: ReactNode;
};

type StudioComponentPlaygroundProps = {
  testId: string;
  title: string;
  description: string;
  meta?: string;
  gallery: StudioGalleryItem[];
  preview: ReactNode;
  controls: ReactNode;
  jsx: string;
  panel?: StudioComponentPanel | null;
  previewAlign?: "center" | "start";
  /** Legacy e2e / bookmark test id for the JSX block */
  usageTestId?: string;
};

/**
 * Compact component page: playground first (settings left · preview right, 50/50) · examples · JSX.
 * Mounts the real shared component via caller — no Studio-only clones.
 */
export function StudioComponentPlayground({
  testId,
  title,
  description,
  meta,
  gallery,
  preview,
  controls,
  jsx,
  panel,
  previewAlign = "center",
  usageTestId,
}: StudioComponentPlaygroundProps) {
  const exitsToast = useExitsToast();
  const galleryRef = useRef<HTMLElement | null>(null);
  const playgroundRef = useRef<HTMLElement | null>(null);
  const motionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const target =
      panel === "gallery"
        ? galleryRef.current
        : panel === "motion"
          ? motionRef.current ?? playgroundRef.current
          : panel === "playground"
            ? playgroundRef.current
            : null;
    target?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [panel]);

  return (
    <div className="studio-cp" data-testid={testId}>
      <header className="studio-cp__header">
        {meta ? <p className="studio-cp__meta">{meta}</p> : null}
        <h2>{title}</h2>
        <p>{description}</p>
      </header>

      <section
        ref={(node) => {
          playgroundRef.current = node;
          motionRef.current = node;
        }}
        className="studio-cp__block"
        data-testid={`${testId}-playground`}
        data-panel={panel ?? undefined}
        aria-label="Interactive playground"
      >
        <p className="studio-cp__section-label">Playground</p>
        <div className="studio-cp__playground">
          <div className="studio-cp__props" data-testid={`${testId}-props`}>
            {controls}
          </div>
          <div
            className="studio-cp__preview"
            data-align={previewAlign}
            data-testid={`${testId}-preview`}
          >
            {preview}
          </div>
        </div>
      </section>

      <section
        ref={galleryRef}
        className="studio-cp__block"
        data-testid={`${testId}-gallery`}
        aria-label="Examples"
      >
        <p className="studio-cp__section-label">Examples</p>
        <div className="studio-cp__gallery">
          {gallery.map((item) => (
            <div
              key={item.id}
              className="studio-cp__gallery-item"
              data-span={item.span === 2 ? "2" : undefined}
              data-testid={`${testId}-gallery-${item.id}`}
            >
              <p className="studio-cp__gallery-caption">{item.caption}</p>
              {item.node}
            </div>
          ))}
        </div>
      </section>

      <section
        className="studio-cp__code"
        data-testid={`${testId}-code`}
        aria-label="JSX"
      >
        <div className="studio-cp__code-toolbar">
          <p className="studio-cp__section-label" style={{ margin: 0 }}>
            JSX
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid={`${testId}-copy`}
            onClick={async () => {
              const ok = await copyUiSnippet(jsx);
              if (ok) exitsToast.success("JSX copied");
              else exitsToast.error("Copy failed");
            }}
          >
            <Copy className="size-3.5" aria-hidden />
            Copy
          </Button>
        </div>
        <pre
          tabIndex={0}
          data-testid={usageTestId ?? `${testId}-usage`}
        >
          <code>{jsx}</code>
        </pre>
      </section>
    </div>
  );
}

export function StudioPropGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="studio-cp__prop-group">
      <p className="studio-cp__prop-group-title">{title}</p>
      {children}
    </div>
  );
}

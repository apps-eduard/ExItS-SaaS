import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import { Skeleton } from "@/components/shadcn/skeleton";
import { cn } from "@/lib/utils";

export type ExitsTimelineStatus =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info";

export type ExitsTimelineItem = {
  id: string;
  title: string;
  description?: string;
  occurredAt: string;
  status?: ExitsTimelineStatus;
  statusLabel?: string;
  icon?: LucideIcon;
  details?: ReactNode;
};

type Props = {
  items: ReadonlyArray<ExitsTimelineItem>;
  loading?: boolean;
  emptyTitle?: string;
  emptyDetail?: string;
  className?: string;
  testId?: string;
};

const STATUS_CLASS: Record<ExitsTimelineStatus, string> = {
  neutral: "exits-timeline__dot--neutral",
  success: "exits-timeline__dot--success",
  warning: "exits-timeline__dot--warning",
  danger: "exits-timeline__dot--danger",
  info: "exits-timeline__dot--info",
};

export function ExitsTimeline({
  items,
  loading = false,
  emptyTitle = "No activity yet",
  emptyDetail = "Timeline events will appear here.",
  className,
  testId = "exits-timeline",
}: Props) {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  if (loading) {
    return (
      <div className={cn("exits-timeline", className)} data-testid={testId} aria-busy="true">
        <Skeleton className="mb-3 h-14 w-full" />
        <Skeleton className="mb-3 h-14 w-full" />
        <Skeleton className="h-14 w-3/4" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className={cn("exits-timeline exits-timeline--empty", className)} data-testid={testId}>
        <h3 className="exs-type-card">{emptyTitle}</h3>
        <p className="exs-type-secondary text-muted-foreground">{emptyDetail}</p>
      </div>
    );
  }

  return (
    <ol className={cn("exits-timeline", className)} data-testid={testId}>
      {items.map((item) => {
        const Icon = item.icon;
        const status = item.status ?? "neutral";
        const expanded = Boolean(openIds[item.id]);
        return (
          <li key={item.id} className="exits-timeline__item">
            <div className={cn("exits-timeline__dot", STATUS_CLASS[status])} aria-hidden>
              {Icon ? <Icon className="size-3.5" /> : null}
            </div>
            <div className="exits-timeline__body">
              <div className="exits-timeline__meta">
                <time className="exits-timeline__time exs-type-caption" dateTime={item.occurredAt}>
                  {item.occurredAt}
                </time>
                {item.statusLabel ? (
                  <Badge variant="outline" className="exits-timeline__badge font-normal">
                    {item.statusLabel}
                  </Badge>
                ) : null}
              </div>
              <h3 className="exits-timeline__title exs-type-label">{item.title}</h3>
              {item.description ? (
                <p className="exits-timeline__desc exs-type-secondary">{item.description}</p>
              ) : null}
              {item.details ? (
                <div className="exits-timeline__details">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="exits-timeline__expand"
                    aria-expanded={expanded}
                    onClick={() =>
                      setOpenIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                  >
                    {expanded ? "Hide details" : "Show details"}
                    <ChevronDown
                      className={cn("size-4 transition-transform", expanded && "rotate-180")}
                      aria-hidden
                    />
                  </Button>
                  {expanded ? (
                    <div className="exits-timeline__details-panel">{item.details}</div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

"use client";

import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/card";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { cn } from "@/lib/utils";

export type ExitsKpiCardProps = {
  title: string;
  description?: string;
  amount: number;
  /** Optional trailing / caption under the amount. */
  caption?: ReactNode;
  className?: string;
  /** KPI cards stay static — motion is not applied. */
  "data-testid"?: string;
};

/**
 * Shared KPI surface — Card + MoneyDisplay (tabular nums).
 * No amount tween / decorative motion (financial readability).
 */
export function ExitsKpiCard({
  title,
  description,
  amount,
  caption,
  className,
  "data-testid": testId = "exits-kpi-card",
}: ExitsKpiCardProps) {
  return (
    <Card
      motion="none"
      className={cn("exits-kpi-card", className)}
      data-testid={testId}
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {description ? (
          <CardDescription>{description}</CardDescription>
        ) : null}
      </CardHeader>
      <CardContent>
        <MoneyDisplay amount={amount} variant="kpi" />
        {caption ? (
          <div className="mt-2 text-xs text-muted-foreground">{caption}</div>
        ) : null}
      </CardContent>
    </Card>
  );
}

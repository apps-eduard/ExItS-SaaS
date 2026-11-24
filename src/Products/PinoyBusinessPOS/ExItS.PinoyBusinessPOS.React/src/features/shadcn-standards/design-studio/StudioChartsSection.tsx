import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import {
  CHART_INTRO_MS,
  readDashboardChartTheme,
} from "@/features/reports/dashboard/chart-theme";
import { usePrefersReducedMotion } from "@/features/reports/dashboard/useChartMotion";
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import { formatPeso } from "@/lib/format-money";

/** Design Studio sample series only — never wire into production dashboards. */
const TREND_FIXTURE = [
  { label: "Mon", amount: 4200, count: 18 },
  { label: "Tue", amount: 5100, count: 22 },
  { label: "Wed", amount: 3800, count: 15 },
  { label: "Thu", amount: 6400, count: 28 },
  { label: "Fri", amount: 7200, count: 31 },
  { label: "Sat", amount: 9100, count: 40 },
  { label: "Sun", amount: 5600, count: 24 },
];

const ZERO_FIXTURE = TREND_FIXTURE.map((p) => ({ ...p, amount: 0, count: 0 }));

const MIX_FIXTURE = [
  { name: "Cash", value: 48 },
  { name: "GCash", value: 32 },
  { name: "Utang", value: 14 },
  { name: "Other", value: 6 },
];

const EMPTY_MIX: typeof MIX_FIXTURE = [];

function SectionHead({ title, description }: { title: string; description: string }) {
  return (
    <div className="exits-design-studio__section-head">
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}

function StudioCard({
  title,
  description,
  children,
  wide,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <section className={`studio-card${wide ? " md:col-span-2 xl:col-span-3" : ""}`}>
      <h2>{title}</h2>
      {description ? <p className="studio-card__desc">{description}</p> : null}
      {children}
    </section>
  );
}

function ChartFrame({
  ariaLabel,
  summary,
  children,
  empty,
}: {
  ariaLabel: string;
  summary: string;
  children: React.ReactNode;
  empty?: boolean;
}) {
  return (
    <div
      className="studio-chart-frame min-h-[220px] w-full min-w-0"
      role="img"
      aria-label={ariaLabel}
      data-empty={empty ? "true" : undefined}
    >
      <p className="sr-only">{summary}</p>
      {empty ? (
        <div className="flex min-h-[200px] items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 px-4 text-center text-sm text-muted-foreground">
          No sample data for this chart state.
        </div>
      ) : (
        children
      )}
    </div>
  );
}

export function StudioChartsSection() {
  const controls = useDesignStudioControls();
  const systemReduced = usePrefersReducedMotion();
  const reduced = systemReduced || controls.reducedMotionPreview;
  const [zeroMode, setZeroMode] = useState(false);
  const [emptyMode, setEmptyMode] = useState(false);
  const theme = useMemo(
    () => readDashboardChartTheme(),
    [controls.resolvedTheme, controls.palette],
  );

  const trend = emptyMode ? [] : zeroMode ? ZERO_FIXTURE : TREND_FIXTURE;
  const mix = emptyMode ? EMPTY_MIX : zeroMode ? MIX_FIXTURE.map((d) => ({ ...d, value: 0 })) : MIX_FIXTURE;
  const anim = !reduced;
  const duration = reduced ? 0 : CHART_INTRO_MS;

  const kpiLatest = trend.length ? trend[trend.length - 1]!.amount : 0;
  const kpiPrev = trend.length > 1 ? trend[trend.length - 2]!.amount : 0;
  const kpiDelta = kpiPrev === 0 ? 0 : ((kpiLatest - kpiPrev) / kpiPrev) * 100;

  const mixColors = [theme.primary, theme.gcash, theme.utang, theme.other];

  return (
    <div>
      <SectionHead
        title="Charts"
        description="Recharts 3 demos using shared chart-theme tokens. Sample data is Design Studio only."
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge variant="secondary">Theme: {controls.theme}</Badge>
        <Badge variant="outline">Motion: {reduced ? "reduced" : "full"}</Badge>
        <Button size="sm" variant={zeroMode ? "secondary" : "outline"} onClick={() => setZeroMode((v) => !v)}>
          {zeroMode ? "Restore amounts" : "Zero-data state"}
        </Button>
        <Button size="sm" variant={emptyMode ? "secondary" : "outline"} onClick={() => setEmptyMode((v) => !v)}>
          {emptyMode ? "Restore series" : "Empty state"}
        </Button>
      </div>
      <div className="exits-design-studio__grid exits-design-studio__grid--wide">
        <StudioCard
          title="Financial KPI trend"
          description="Sample weekly sales KPI with delta — fixture only."
          wide
        >
          <div className="mb-3 flex flex-wrap items-end gap-3">
            <div>
              <div className="text-xs text-muted-foreground">Sample net sales</div>
              <div className="exits-shadcn-money text-2xl font-semibold tabular-nums">
                {formatPeso(kpiLatest)}
              </div>
            </div>
            <Badge variant={kpiDelta >= 0 ? "default" : "destructive"}>
              {Number.isFinite(kpiDelta) ? `${kpiDelta >= 0 ? "+" : ""}${kpiDelta.toFixed(1)}%` : "—"} vs prior day
            </Badge>
          </div>
          <ChartFrame
            ariaLabel="Sample financial KPI trend line chart"
            summary={`Sample net sales ${formatPeso(kpiLatest)} with ${trend.length} points.`}
            empty={emptyMode || trend.every((p) => p.amount === 0)}
          >
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.border} />
                <XAxis dataKey="label" tick={{ fill: theme.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: theme.muted, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                  tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
                />
                <Tooltip formatter={(value) => formatPeso(Number(value))} />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke={theme.primary}
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={anim}
                  animationDuration={duration}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartFrame>
        </StudioCard>

        <StudioCard title="Line chart" description="Daily amount series.">
          <ChartFrame
            ariaLabel="Sample line chart of daily amounts"
            summary="Line chart of sample daily amounts."
            empty={emptyMode}
          >
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.border} />
                <XAxis dataKey="label" tick={{ fill: theme.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip formatter={(value) => formatPeso(Number(value))} />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke={theme.success}
                  strokeWidth={2}
                  isAnimationActive={anim}
                  animationDuration={duration}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartFrame>
        </StudioCard>

        <StudioCard title="Area chart" description="Filled primary wash.">
          <ChartFrame
            ariaLabel="Sample area chart of daily amounts"
            summary="Area chart of sample daily amounts."
            empty={emptyMode}
          >
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="studioAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={theme.primary} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={theme.primary} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.border} />
                <XAxis dataKey="label" tick={{ fill: theme.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip formatter={(value) => formatPeso(Number(value))} />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke={theme.primary}
                  fill="url(#studioAreaFill)"
                  isAnimationActive={anim}
                  animationDuration={duration}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartFrame>
        </StudioCard>

        <StudioCard title="Bar chart" description="Transaction counts.">
          <ChartFrame
            ariaLabel="Sample bar chart of transaction counts"
            summary="Bar chart of sample transaction counts."
            empty={emptyMode}
          >
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.border} />
                <XAxis dataKey="label" tick={{ fill: theme.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip />
                <Bar
                  dataKey="count"
                  fill={theme.gcash}
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={anim}
                  animationDuration={duration}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        </StudioCard>

        <StudioCard title="Donut chart" description="Payment mix fixture with legend.">
          <ChartFrame
            ariaLabel="Sample donut chart of payment mix"
            summary="Donut chart of sample payment method mix."
            empty={emptyMode || mix.every((d) => d.value === 0)}
          >
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={mix}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={2}
                  isAnimationActive={anim}
                  animationDuration={duration}
                >
                  {mix.map((entry, index) => (
                    <Cell key={entry.name} fill={mixColors[index % mixColors.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${Number(value)}%`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartFrame>
        </StudioCard>
      </div>
    </div>
  );
}

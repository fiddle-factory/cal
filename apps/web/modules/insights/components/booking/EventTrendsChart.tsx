"use client";

import { useEffect, useId, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

import { useLocale } from "@calcom/lib/hooks/useLocale";
import { trpc } from "@calcom/trpc/react";
import type { RouterOutputs } from "@calcom/trpc/react";

import { useInsightsBookingParameters } from "@calcom/web/modules/insights/hooks/useInsightsBookingParameters";
import { useToggleableLegend } from "@calcom/web/modules/insights/hooks/useToggleableLegend";
import { valueFormatter } from "@calcom/features/insights/lib/valueFormatter";
import { ChartCard } from "../ChartCard";

const COLOR = {
  CREATED: "#a855f7",
  COMPLETED: "#22c55e",
  RESCHEDULED: "#3b82f6",
  CANCELLED: "#ef4444",
  NO_SHOW_HOST: "#64748b",
  NO_SHOW_GUEST: "#f97316",
};

export const legend = [
  { label: "Created", color: COLOR.CREATED },
  { label: "Completed", color: COLOR.COMPLETED },
  { label: "Rescheduled", color: COLOR.RESCHEDULED },
  { label: "Cancelled", color: COLOR.CANCELLED },
  { label: "No-Show (Host)", color: COLOR.NO_SHOW_HOST },
  { label: "No-Show (Guest)", color: COLOR.NO_SHOW_GUEST },
];

type EventTrendsData = RouterOutputs["viewer"]["insights"]["eventTrends"][number];

// Custom Tooltip component
const CustomTooltip = ({
  active,
  payload,
  label: _label,
}: {
  active?: boolean;
  payload?: Array<{
    value: number;
    dataKey: string;
    name: string;
    color: string;
    payload: EventTrendsData;
  }>;
  label?: string;
}) => {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className="bg-default text-inverted border-subtle rounded-lg border p-3 shadow-lg">
      <p className="text-default font-medium">{payload[0].payload.formattedDateFull}</p>
      {payload.map((entry, index: number) => (
        <p key={index} style={{ color: entry.color }}>
          {entry.name}: {valueFormatter ? valueFormatter(entry.value) : entry.value}
        </p>
      ))}
    </div>
  );
};

const AXIS_TICK = { fill: "var(--cal-text-subtle)", fontSize: 12, fontWeight: 500 };

export const EventTrendsChart = () => {
  const { t } = useLocale();
  const insightsBookingParams = useInsightsBookingParameters();
  const { enabledLegend, toggleSeries } = useToggleableLegend(legend);
  const gradientPrefix = `event-trends-${useId().replace(/:/g, "")}`;

  const [fillOpacity, setFillOpacity] = useState(0.28);
  const [strokeWidth, setStrokeWidth] = useState(2.5);
  const [showEndDots, setShowEndDots] = useState(true);
  const [smoothCurves, setSmoothCurves] = useState(true);

  // geneditor-listener-start
  useEffect(() => {
    const el = document.querySelector('[data-config-id="EventTrendsChart-controls"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.fillOpacity === "number") setFillOpacity(p.fillOpacity);
      if (typeof p.strokeWidth === "number") setStrokeWidth(p.strokeWidth);
      if (typeof p.showEndDots === "boolean") setShowEndDots(p.showEndDots);
      if (typeof p.smoothCurves === "boolean") setSmoothCurves(p.smoothCurves);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  const {
    data: eventTrends,
    isSuccess,
    isPending,
    isError,
  } = trpc.viewer.insights.eventTrends.useQuery(insightsBookingParams, {
    staleTime: 180000,
    refetchOnWindowFocus: false,
    trpc: {
      context: { skipBatch: true },
    },
  });

  return (
    <ChartCard
      title={t("event_trends")}
      legend={legend}
      legendVariant="dot"
      enabledLegend={enabledLegend}
      onSeriesToggle={toggleSeries}
      isPending={isPending}
      isError={isError}>
      {isSuccess ? (
        <div data-config-id="EventTrendsChart-controls" className="h-80 px-2 pb-2 pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={eventTrends ?? []} margin={{ top: 16, right: 24, left: 0, bottom: 4 }}>
              <defs>
                {legend.map((item, index) => (
                  <linearGradient
                    key={item.label}
                    id={`${gradientPrefix}-${index}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1">
                    <stop offset="0%" stopColor={item.color} stopOpacity={fillOpacity} />
                    <stop offset="100%" stopColor={item.color} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid vertical={false} stroke="var(--cal-border-muted)" />
              <XAxis
                dataKey="Month"
                axisLine={false}
                tickLine={false}
                tick={AXIS_TICK}
                tickMargin={12}
                padding={{ left: 12, right: 12 }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={AXIS_TICK}
                tickMargin={8}
                width={44}
                tickFormatter={valueFormatter}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ stroke: "var(--cal-border-subtle)", strokeWidth: 1 }}
              />
              {enabledLegend.map((item) => {
                const gradientIndex = legend.findIndex((l) => l.label === item.label);
                const lastIndex = (eventTrends?.length ?? 0) - 1;
                return (
                  <Area
                    key={item.label}
                    type={smoothCurves ? "monotone" : "linear"}
                    dataKey={item.label}
                    name={item.label}
                    stroke={item.color}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill={`url(#${gradientPrefix}-${gradientIndex})`}
                    fillOpacity={1}
                    dot={(props: { cx?: number; cy?: number; index?: number }) =>
                      showEndDots && props.index === lastIndex && props.cx != null && props.cy != null ? (
                        <circle
                          key={`${item.label}-end`}
                          cx={props.cx}
                          cy={props.cy}
                          r={4.5}
                          fill={item.color}
                          stroke="var(--cal-bg)"
                          strokeWidth={2}
                        />
                      ) : (
                        <g key={`${item.label}-${props.index}`} />
                      )
                    }
                    activeDot={{ r: 5, stroke: "var(--cal-bg)", strokeWidth: 2 }}
                    animationDuration={1000}
                  />
                );
              })}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : null}
    </ChartCard>
  );
};

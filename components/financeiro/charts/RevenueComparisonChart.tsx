"use client";

import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Client, ClientBillingRecord, Contract } from "@/lib/types";
import { getRevenueComparison } from "@/lib/financial-analytics";
import { CHART_AXIS, CHART_CRITICAL, CHART_GOOD, CHART_GRID, CHART_NEUTRAL, TOOLTIP_STYLE, TOOLTIP_LABEL_STYLE } from "@/components/charts/chart-tokens";

function formatCompactBRL(value: number) {
  return new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

const BAR_COLOR: Record<string, string> = { Prevista: CHART_NEUTRAL, Recebida: CHART_GOOD, "Em aberto": CHART_CRITICAL };

export function RevenueComparisonChart({
  contracts,
  billingRecords,
  clients,
}: {
  contracts: Contract[];
  billingRecords: ClientBillingRecord[];
  clients: Client[];
}) {
  const data = useMemo(() => getRevenueComparison(contracts, billingRecords, clients), [contracts, billingRecords, clients]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke={CHART_GRID} />
        <XAxis type="number" tickFormatter={formatCompactBRL} tick={{ fill: CHART_AXIS, fontSize: 11 }} axisLine={{ stroke: CHART_GRID }} tickLine={false} />
        <YAxis type="category" dataKey="label" width={80} tick={{ fill: CHART_AXIS, fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          cursor={{ fill: "hsl(var(--muted))" }}
          contentStyle={TOOLTIP_STYLE}
          labelStyle={TOOLTIP_LABEL_STYLE}
          formatter={(value) => [`R$ ${Number(value).toLocaleString("pt-BR")}`, ""]}
        />
        <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={22}>
          {data.map((d) => (
            <Cell key={d.label} fill={BAR_COLOR[d.label] ?? CHART_NEUTRAL} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

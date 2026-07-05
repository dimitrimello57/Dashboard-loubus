"use client";

import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Client, Contract } from "@/lib/types";
import { getRevenueByClient } from "@/lib/financial-analytics";
import { CHART_AXIS, CHART_GRID, CHART_SINGLE, TOOLTIP_STYLE, TOOLTIP_LABEL_STYLE } from "@/components/charts/chart-tokens";

function formatCompactBRL(value: number) {
  return new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function RevenueByClientChart({ contracts, clients }: { contracts: Contract[]; clients: Client[] }) {
  const data = useMemo(() => getRevenueByClient(contracts, clients), [contracts, clients]);

  if (data.length === 0) {
    return <p className="flex h-full items-center justify-center text-xs text-muted-foreground">Nenhum contrato assinado ainda.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke={CHART_GRID} />
        <XAxis type="number" tickFormatter={formatCompactBRL} tick={{ fill: CHART_AXIS, fontSize: 11 }} axisLine={{ stroke: CHART_GRID }} tickLine={false} />
        <YAxis type="category" dataKey="clientName" width={100} tick={{ fill: CHART_AXIS, fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          cursor={{ fill: "hsl(var(--muted))" }}
          contentStyle={TOOLTIP_STYLE}
          labelStyle={TOOLTIP_LABEL_STYLE}
          formatter={(value) => [`R$ ${Number(value).toLocaleString("pt-BR")}`, "Mensalidade"]}
        />
        <Bar dataKey="value" fill={CHART_SINGLE} radius={[0, 4, 4, 0]} maxBarSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}

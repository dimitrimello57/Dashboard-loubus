"use client";

import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Client, ClientBillingRecord } from "@/lib/types";
import { getFinancialSummary } from "@/lib/analytics";
import { CHART_AXIS, CHART_CRITICAL, CHART_GOOD, CHART_GRID, CHART_SINGLE, TOOLTIP_STYLE, TOOLTIP_LABEL_STYLE } from "./chart-tokens";

function formatCompactBRL(value: number) {
  return new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

// Comparação de magnitude entre categorias financeiras diferentes (não pizza,
// conforme pedido — barras deixam a diferença de valores muito mais clara).
// Só a barra "Saldo previsto" carrega cor de status (bom/crítico conforme o
// sinal), porque é a única que representa polaridade — as outras quatro são
// só magnitude, mesma cor neutra.
export function FinancialSummaryChart({ clients, billingRecords }: { clients: Client[]; billingRecords: ClientBillingRecord[] }) {
  const summary = useMemo(() => getFinancialSummary(clients, billingRecords), [clients, billingRecords]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={summary.bars} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke={CHART_GRID} />
        <XAxis
          type="number"
          tickFormatter={formatCompactBRL}
          tick={{ fill: CHART_AXIS, fontSize: 11 }}
          axisLine={{ stroke: CHART_GRID }}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="label"
          width={110}
          tick={{ fill: CHART_AXIS, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: "hsl(var(--muted))" }}
          contentStyle={TOOLTIP_STYLE}
          labelStyle={TOOLTIP_LABEL_STYLE}
          formatter={(value) => [`R$ ${Number(value).toLocaleString("pt-BR")}`, ""]}
        />
        <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={22}>
          {summary.bars.map((bar) => (
            <Cell
              key={bar.label}
              fill={bar.label === "Saldo previsto" ? (bar.value >= 0 ? CHART_GOOD : CHART_CRITICAL) : CHART_SINGLE}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

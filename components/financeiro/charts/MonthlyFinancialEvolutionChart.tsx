"use client";

import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CashFlowEntry, Contract } from "@/lib/types";
import { getMonthlyEvolution } from "@/lib/financial-analytics";
import { CHART_AXIS, CHART_CRITICAL, CHART_GOOD, CHART_GRID, CHART_SINGLE, TOOLTIP_STYLE, TOOLTIP_LABEL_STYLE } from "@/components/charts/chart-tokens";

function formatCompactBRL(value: number) {
  return new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

// Só o mês mais recente (rightmost) é dado real — os 3 anteriores são a mesma
// base projetada para trás (sem histórico de caixa real ainda). Rotulado como
// "estimativa" na legenda para não passar a impressão de série histórica real.
export function MonthlyFinancialEvolutionChart({ contracts, cashFlowEntries, referenceMonth }: { contracts: Contract[]; cashFlowEntries: CashFlowEntry[]; referenceMonth: string }) {
  const data = useMemo(() => getMonthlyEvolution(contracts, cashFlowEntries, referenceMonth), [contracts, cashFlowEntries, referenceMonth]);

  return (
    <div className="flex h-full flex-col gap-1">
      <div className="flex justify-center gap-3 text-[11px] text-muted-foreground">
        <Legend color={CHART_GOOD} label="Receita" />
        <Legend color={CHART_CRITICAL} label="Custos" />
        <Legend color={CHART_SINGLE} label="Saldo" />
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={CHART_GRID} />
          <XAxis dataKey="month" tick={{ fill: CHART_AXIS, fontSize: 11 }} axisLine={{ stroke: CHART_GRID }} tickLine={false} />
          <YAxis tickFormatter={formatCompactBRL} tick={{ fill: CHART_AXIS, fontSize: 11 }} axisLine={false} tickLine={false} width={48} />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={TOOLTIP_LABEL_STYLE}
            formatter={(value, name) => [`R$ ${Number(value).toLocaleString("pt-BR")}`, name]}
          />
          <Line type="monotone" dataKey="receita" name="Receita" stroke={CHART_GOOD} strokeWidth={2} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="custos" name="Custos" stroke={CHART_CRITICAL} strokeWidth={2} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="saldo" name="Saldo" stroke={CHART_SINGLE} strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
      <p className="text-center text-[10px] text-muted-foreground">Meses anteriores ao atual são estimativa (sem histórico de caixa real ainda)</p>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}

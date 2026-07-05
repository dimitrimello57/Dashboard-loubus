"use client";

import { useMemo } from "react";
import { Pie, PieChart, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { CashFlowCategory, CashFlowEntry } from "@/lib/types";
import { getCostComposition, CostCompositionDatum } from "@/lib/financial-analytics";
import { TOOLTIP_STYLE, TOOLTIP_LABEL_STYLE } from "@/components/charts/chart-tokens";

// Identidade categórica (5 categorias de saída) — ordem fixa de hue,
// independente de qual categoria tem mais valor no mês.
const CATEGORY_COLOR: Record<CashFlowCategory, string> = {
  equipe: "var(--chart-cat-1)",
  ferramentas: "var(--chart-cat-2)",
  impostos: "var(--chart-cat-3)",
  freelancer: "var(--chart-cat-4)",
  outro: "var(--chart-cat-5)",
  recorrente: "var(--chart-cat-6)",
  servico_avulso: "var(--chart-cat-7)",
};

export function CostCompositionChart({ cashFlowEntries, referenceMonth }: { cashFlowEntries: CashFlowEntry[]; referenceMonth: string }) {
  const data = useMemo(() => getCostComposition(cashFlowEntries, referenceMonth), [cashFlowEntries, referenceMonth]);
  const total = data.reduce((sum, d) => sum + d.value, 0);

  if (total === 0) {
    return <p className="flex h-full items-center justify-center text-xs text-muted-foreground">Nenhuma saída registrada neste mês.</p>;
  }

  return (
    <div className="flex h-full items-center gap-3">
      <div className="h-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data as unknown as Record<string, unknown>[]}
              dataKey="value"
              nameKey="label"
              innerRadius="55%"
              outerRadius="90%"
              paddingAngle={2}
              stroke="hsl(var(--card))"
              strokeWidth={2}
            >
              {data.map((d) => (
                <Cell key={d.category} fill={CATEGORY_COLOR[d.category]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              labelStyle={TOOLTIP_LABEL_STYLE}
              formatter={(value, _name, item) => {
                const payload = item.payload as CostCompositionDatum;
                return [`R$ ${Number(value).toLocaleString("pt-BR")} (${Math.round((Number(value) / total) * 100)}%)`, payload.label];
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex max-w-[45%] flex-col gap-1 text-xs">
        {data.map((d) => (
          <li key={d.category} className="flex items-center gap-1.5 text-muted-foreground">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: CATEGORY_COLOR[d.category] }} />
            <span className="truncate">{d.label}</span>
            <span className="ml-auto shrink-0 font-medium text-foreground">R$ {d.value.toLocaleString("pt-BR")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

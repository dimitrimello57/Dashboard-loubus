"use client";

import { useMemo } from "react";
import { Pie, PieChart, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Contract, ContractStatus } from "@/lib/types";
import { getContractStatusDistribution, ContractStatusDatum } from "@/lib/financial-analytics";
import { CHART_GOOD, CHART_WARNING, CHART_CRITICAL, CHART_NEUTRAL, TOOLTIP_STYLE, TOOLTIP_LABEL_STYLE } from "@/components/charts/chart-tokens";

// Mesmos tokens semânticos de CONTRACT_STATUS_VARIANT (Badge).
const STATUS_COLOR: Record<ContractStatus, string> = {
  rascunho: CHART_NEUTRAL,
  gerado: CHART_NEUTRAL,
  enviado: CHART_NEUTRAL,
  aguardando_assinatura: CHART_WARNING,
  assinado: CHART_GOOD,
  cancelado: CHART_CRITICAL,
};

export function ContractStatusChart({ contracts }: { contracts: Contract[] }) {
  const data = useMemo(() => getContractStatusDistribution(contracts), [contracts]);
  const total = data.reduce((sum, d) => sum + d.count, 0);

  if (total === 0) {
    return <p className="flex h-full items-center justify-center text-xs text-muted-foreground">Nenhum contrato cadastrado.</p>;
  }

  return (
    <div className="flex h-full items-center gap-3">
      <div className="h-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data as unknown as Record<string, unknown>[]}
              dataKey="count"
              nameKey="label"
              innerRadius="55%"
              outerRadius="90%"
              paddingAngle={2}
              stroke="hsl(var(--card))"
              strokeWidth={2}
            >
              {data.map((d) => (
                <Cell key={d.status} fill={STATUS_COLOR[d.status]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              labelStyle={TOOLTIP_LABEL_STYLE}
              formatter={(value, _name, item) => {
                const payload = item.payload as ContractStatusDatum;
                return [`${value} (${Math.round((Number(value) / total) * 100)}%)`, payload.label];
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex max-w-[45%] flex-col gap-1 text-xs">
        {data.map((d) => (
          <li key={d.status} className="flex items-center gap-1.5 text-muted-foreground">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: STATUS_COLOR[d.status] }} />
            <span className="truncate">{d.label}</span>
            <span className="ml-auto shrink-0 font-medium text-foreground">{d.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

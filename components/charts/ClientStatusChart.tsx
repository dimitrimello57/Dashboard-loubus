"use client";

import { useMemo } from "react";
import { Pie, PieChart, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Client, ClientCommercialStatus } from "@/lib/types";
import { ClientStatusCount, getClientStatusDistribution } from "@/lib/analytics";
import { CHART_GOOD, CHART_WARNING, CHART_CRITICAL, CHART_NEUTRAL, TOOLTIP_STYLE, TOOLTIP_LABEL_STYLE } from "./chart-tokens";

// Este gráfico só mostra os 4 estágios "pós-venda" (ver getClientStatusDistribution),
// nunca os estágios de funil comercial — por isso é um campo de estado
// (bom/neutro/ruim), não uma identidade arbitrária, e usa os tokens
// semânticos de status (os mesmos de Badge/COMMERCIAL_STATUS_VARIANT) em vez
// de uma paleta categórica nova.
const CHURN_COLOR: Partial<Record<ClientCommercialStatus, string>> = {
  ativo: CHART_GOOD,
  em_risco: CHART_WARNING,
  pausado: CHART_NEUTRAL,
  cancelado: CHART_CRITICAL,
};

export function ClientStatusChart({ clients }: { clients: Client[] }) {
  const data = useMemo(() => getClientStatusDistribution(clients).filter((d) => d.count > 0), [clients]);
  const total = data.reduce((sum, d) => sum + d.count, 0);

  if (total === 0) {
    return <p className="flex h-full items-center justify-center text-xs text-muted-foreground">Nenhum cliente cadastrado.</p>;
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
                <Cell key={d.status} fill={CHURN_COLOR[d.status] ?? CHART_NEUTRAL} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              labelStyle={TOOLTIP_LABEL_STYLE}
              formatter={(value, _name, item) => {
                const payload = item.payload as ClientStatusCount;
                return [`${value} (${Math.round((Number(value) / total) * 100)}%)`, payload.label];
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex max-w-[45%] flex-col gap-1 text-xs">
        {data.map((d) => (
          <li key={d.status} className="flex items-center gap-1.5 text-muted-foreground">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: CHURN_COLOR[d.status] ?? CHART_NEUTRAL }} />
            <span className="truncate">{d.label}</span>
            <span className="ml-auto shrink-0 font-medium text-foreground">{d.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

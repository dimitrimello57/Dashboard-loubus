"use client";

import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Task } from "@/lib/types";
import { BottleneckItem, getBottlenecks } from "@/lib/analytics";
import { CHART_AXIS, CHART_CRITICAL, CHART_GRID, CHART_SINGLE, CHART_WARNING, TOOLTIP_STYLE, TOOLTIP_LABEL_STYLE } from "./chart-tokens";

function severityColor(days: number) {
  if (days >= 10) return CHART_CRITICAL;
  if (days >= 5) return CHART_WARNING;
  return CHART_SINGLE;
}

// Barra horizontal das tarefas paradas há mais tempo no status atual. Cor por
// severidade (dias parada) porque aqui a série É um sinal de bom/ruim — não
// uma identidade arbitrária — por isso usa os tokens de status.
export function BottlenecksChart({ tasks, limit = 5 }: { tasks: Task[]; limit?: number }) {
  const data = useMemo(() => getBottlenecks(tasks, limit), [tasks, limit]);

  if (data.length === 0) {
    return <p className="flex h-full items-center justify-center text-xs text-muted-foreground">Nenhuma demanda em aberto.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke={CHART_GRID} />
        <XAxis
          type="number"
          allowDecimals={false}
          tick={{ fill: CHART_AXIS, fontSize: 11 }}
          axisLine={{ stroke: CHART_GRID }}
          tickLine={false}
          unit="d"
        />
        <YAxis
          type="category"
          dataKey="code"
          width={64}
          tick={{ fill: CHART_AXIS, fontSize: 11, fontFamily: "monospace" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: "hsl(var(--muted))" }}
          contentStyle={TOOLTIP_STYLE}
          labelStyle={TOOLTIP_LABEL_STYLE}
          formatter={(value, _name, item) => {
            const payload = item.payload as BottleneckItem;
            return [`${value} dias em ${payload.statusLabel}`, payload.title];
          }}
        />
        <Bar dataKey="daysInStatus" radius={[0, 4, 4, 0]} maxBarSize={20}>
          {data.map((d) => (
            <Cell key={d.taskId} fill={severityColor(d.daysInStatus)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

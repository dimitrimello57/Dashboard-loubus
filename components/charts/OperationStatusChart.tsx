"use client";

import { useMemo } from "react";
import { Pie, PieChart, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Task } from "@/lib/types";
import { StatusCount, getStatusDistribution } from "@/lib/analytics";
import { STATUS_CHART_COLOR, TOOLTIP_STYLE, TOOLTIP_LABEL_STYLE } from "./chart-tokens";

export function OperationStatusChart({ tasks }: { tasks: Task[] }) {
  const data = useMemo(() => getStatusDistribution(tasks).filter((d) => d.count > 0), [tasks]);
  const total = data.reduce((sum, d) => sum + d.count, 0);

  if (total === 0) {
    return <p className="flex h-full items-center justify-center text-xs text-muted-foreground">Sem tarefas ainda.</p>;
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
                <Cell key={d.status} fill={STATUS_CHART_COLOR[d.status]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              labelStyle={TOOLTIP_LABEL_STYLE}
              formatter={(value, _name, item) => {
                const payload = item.payload as StatusCount;
                return [`${value} (${Math.round((Number(value) / total) * 100)}%)`, payload.label];
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex max-w-[45%] flex-col gap-1 text-xs">
        {data.map((d) => (
          <li key={d.status} className="flex items-center gap-1.5 text-muted-foreground">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: STATUS_CHART_COLOR[d.status] }} />
            <span className="truncate">{d.label}</span>
            <span className="ml-auto shrink-0 font-medium text-foreground">{d.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

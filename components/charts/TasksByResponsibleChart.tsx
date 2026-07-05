"use client";

import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Task, User } from "@/lib/types";
import { getWorkloadByResponsible } from "@/lib/analytics";
import { CHART_AXIS, CHART_GRID, CHART_SINGLE, TOOLTIP_STYLE, TOOLTIP_LABEL_STYLE } from "./chart-tokens";

// Comparação de magnitude (tarefas abertas) entre pessoas — série única, uma
// só cor (o eixo já carrega a identidade de cada responsável, não a cor).
export function TasksByResponsibleChart({ tasks, users }: { tasks: Task[]; users: User[] }) {
  const data = useMemo(() => getWorkloadByResponsible(tasks, users), [tasks, users]);

  if (data.length === 0) {
    return <p className="flex h-full items-center justify-center text-xs text-muted-foreground">Nenhuma tarefa atribuída ainda.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }} barCategoryGap="30%">
        <CartesianGrid vertical={false} stroke={CHART_GRID} />
        <XAxis dataKey="name" tick={{ fill: CHART_AXIS, fontSize: 11 }} axisLine={{ stroke: CHART_GRID }} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fill: CHART_AXIS, fontSize: 11 }} axisLine={false} tickLine={false} width={24} />
        <Tooltip
          cursor={{ fill: "hsl(var(--muted))" }}
          contentStyle={TOOLTIP_STYLE}
          labelStyle={TOOLTIP_LABEL_STYLE}
          formatter={(value) => [`${value} tarefas`, ""]}
        />
        <Bar dataKey="count" fill={CHART_SINGLE} radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}

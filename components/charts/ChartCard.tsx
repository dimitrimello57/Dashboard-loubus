"use client";

import { cn } from "@/lib/utils";

/**
 * Wrapper visual comum aos gráficos da Home Admin: título + área com altura
 * fixa. Não injeta ResponsiveContainer — cada gráfico específico (que às
 * vezes precisa compor o donut/barra com uma legenda ao lado) gerencia seu
 * próprio ResponsiveContainer internamente, para não quebrar a relação
 * pai-filho direta que o Recharts exige entre ResponsiveContainer e o chart.
 */
export function ChartCard({
  title,
  height = 200,
  className,
  children,
}: {
  title?: string;
  height?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {title && <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>}
      <div style={{ height }}>{children}</div>
    </div>
  );
}

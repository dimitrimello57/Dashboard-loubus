// Cores dos gráficos como strings CSS puras (CSS custom properties), nunca
// hex fixo em JS. O navegador resolve `var(--chart-cat-N)` e `hsl(var(--x))`
// no momento da pintura, então trocar de tema (classe `.dark` no <html>) já
// atualiza os gráficos sozinho — sem hook, sem estado React, sem
// getComputedStyle. Ver app/globals.css para os valores por tema.
import { TaskStatus } from "@/lib/types";

// 7 slots categóricos validados (six-checks da skill de dataviz) — ordem fixa
// por status, nunca reordenar por gráfico.
export const STATUS_CHART_COLOR: Record<TaskStatus, string> = {
  backlog: "var(--chart-cat-1)",
  todo: "var(--chart-cat-2)",
  em_producao: "var(--chart-cat-3)",
  revisao_interna: "var(--chart-cat-4)",
  aguardando_cliente: "var(--chart-cat-5)",
  alteracao: "var(--chart-cat-6)",
  concluido: "var(--chart-cat-7)",
};

// Reaproveita os tokens que já existem no design system (mesmas cores das
// Badges e dos StatTiles) em vez de introduzir uma paleta nova para o mesmo
// significado semântico.
export const CHART_GRID = "hsl(var(--border))";
export const CHART_AXIS = "hsl(var(--muted-foreground))";
export const CHART_SINGLE = "hsl(var(--primary))";
export const CHART_GOOD = "hsl(var(--success))";
export const CHART_WARNING = "hsl(var(--warning))";
export const CHART_CRITICAL = "hsl(var(--destructive))";
export const CHART_NEUTRAL = "hsl(var(--muted-foreground))";

export const TOOLTIP_STYLE = {
  background: "hsl(var(--popover))",
  border: "1px solid hsl(var(--border))",
  borderRadius: "var(--radius)",
  color: "hsl(var(--popover-foreground))",
  fontSize: 12,
  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.06)",
};

export const TOOLTIP_LABEL_STYLE = { color: "hsl(var(--muted-foreground))", marginBottom: 4 };

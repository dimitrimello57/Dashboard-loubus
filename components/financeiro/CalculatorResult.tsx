"use client";

import { useAuth } from "@/lib/store/auth-context";
import { can } from "@/lib/permissions";
import { COMPLEXITY_LABEL, URGENCY_LABEL } from "@/lib/constants";
import { COMPLEXITY_MULTIPLIER, URGENCY_MULTIPLIER, QuoteCalculation } from "@/lib/pricing";
import { ComplexityLevel, UrgencyLevel } from "@/lib/types";

function money(n: number) {
  return `R$ ${n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function CalculatorResult({
  calc,
  complexity,
  urgency,
  desiredMargin,
  discount,
}: {
  calc: QuoteCalculation;
  complexity: ComplexityLevel;
  urgency: UrgencyLevel;
  desiredMargin: number;
  discount: number;
}) {
  const { currentUser } = useAuth();
  const showCosts = Boolean(currentUser && can(currentUser.role, "view_internal_costs"));

  if (!showCosts) {
    return (
      <div className="rounded-md border border-border p-4">
        <p className="text-xs text-muted-foreground">Valor sugerido do orçamento</p>
        <p className="text-2xl font-semibold">{money(calc.finalPrice)}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5 rounded-md border border-border p-4 text-sm">
      <Row label="Custo base (horas + ferramentas + IA + freelancer)" value={money(calc.baseCost)} />
      <Row
        label={`× Complexidade (${COMPLEXITY_LABEL[complexity]}, x${COMPLEXITY_MULTIPLIER[complexity]})`}
        value={money(calc.costAfterComplexity)}
      />
      <Row label={`× Urgência (${URGENCY_LABEL[urgency]}, x${URGENCY_MULTIPLIER[urgency]})`} value={money(calc.costAfterUrgency)} />
      <Row label={`+ Margem desejada (${desiredMargin}%)`} value={money(calc.costWithMargin)} />
      <Row label={`− Desconto (${discount}%)`} value={money(calc.finalPrice)} bold />
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex items-center justify-between ${bold ? "border-t border-border pt-1.5 font-semibold" : "text-muted-foreground"}`}>
      <span>{label}</span>
      <span className={bold ? "text-foreground" : ""}>{value}</span>
    </div>
  );
}

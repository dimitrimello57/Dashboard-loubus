// Motor de cálculo da Calculadora de Serviços (Financeiro > Calculadora).
// Cada etapa é uma função pura e o resultado expõe todos os valores
// intermediários (nunca só o preço final) — a UI mostra a composição
// completa (custo base -> complexidade -> urgência -> margem -> desconto)
// para que o número final nunca pareça "mágico".
import { ComplexityLevel, Service, ServiceQuoteItem, UrgencyLevel } from "@/lib/types";

export const COMPLEXITY_MULTIPLIER: Record<ComplexityLevel, number> = {
  baixa: 1,
  media: 1.15,
  alta: 1.35,
};

export const URGENCY_MULTIPLIER: Record<UrgencyLevel, number> = {
  normal: 1,
  urgente: 1.15,
  expresso: 1.3,
};

export function serviceUnitBaseCost(service: Pick<Service, "estimatedHours" | "internalHourlyCost" | "toolCost" | "aiCost" | "freelancerCost">): number {
  return service.estimatedHours * service.internalHourlyCost + service.toolCost + service.aiCost + service.freelancerCost;
}

export function calculateBaseCost(items: Pick<ServiceQuoteItem, "unitBaseCost" | "quantity">[]): number {
  return items.reduce((sum, item) => sum + item.unitBaseCost * item.quantity, 0);
}

export function applyComplexity(baseCost: number, complexity: ComplexityLevel): number {
  return baseCost * COMPLEXITY_MULTIPLIER[complexity];
}

export function applyUrgency(costAfterComplexity: number, urgency: UrgencyLevel): number {
  return costAfterComplexity * URGENCY_MULTIPLIER[urgency];
}

/** Margem como markup sobre o custo (não como fração do preço final). */
export function applyMargin(costAfterUrgency: number, marginPercent: number): number {
  return costAfterUrgency * (1 + marginPercent / 100);
}

export function applyDiscount(costWithMargin: number, discountPercent: number): number {
  return costWithMargin * (1 - discountPercent / 100);
}

export interface QuoteCalculation {
  baseCost: number;
  costAfterComplexity: number;
  costAfterUrgency: number;
  costWithMargin: number;
  finalPrice: number;
}

export function buildQuoteCalculation(params: {
  items: Pick<ServiceQuoteItem, "unitBaseCost" | "quantity">[];
  complexity: ComplexityLevel;
  urgency: UrgencyLevel;
  desiredMargin: number;
  discount: number;
}): QuoteCalculation {
  const baseCost = calculateBaseCost(params.items);
  const costAfterComplexity = applyComplexity(baseCost, params.complexity);
  const costAfterUrgency = applyUrgency(costAfterComplexity, params.urgency);
  const costWithMargin = applyMargin(costAfterUrgency, params.desiredMargin);
  const finalPrice = applyDiscount(costWithMargin, params.discount);

  return { baseCost, costAfterComplexity, costAfterUrgency, costWithMargin, finalPrice };
}

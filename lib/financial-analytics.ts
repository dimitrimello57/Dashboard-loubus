// Seletores para os 6 gráficos da Visão Geral Financeira (Financeiro > Visão
// Geral). Mesmo princípio de lib/analytics.ts: recebem sempre os arrays ao
// vivo de useData(), nunca reimportam lib/mock-data/* diretamente, e nunca
// duplicam regra já existente (ex.: status de cobrança sempre via
// deriveBillingStatus, nunca recalculado aqui).
import { CashFlowCategory, CashFlowEntry, Client, ClientBillingRecord, Contract, ContractStatus } from "@/lib/types";
import { CASH_FLOW_CATEGORY_LABEL, CONTRACT_STATUS_LABEL, CONTRACT_STATUS_ORDER } from "@/lib/constants";
import { BILLING_STATUS_LABEL } from "@/lib/constants";
import { BillingStatus } from "@/lib/types";
import { deriveBillingStatus } from "@/lib/billing";

export interface RevenueComparisonDatum {
  label: string;
  value: number;
}

export function getRevenueComparison(contracts: Contract[], billingRecords: ClientBillingRecord[], clients: Client[]): RevenueComparisonDatum[] {
  const signed = contracts.filter((c) => c.status === "assinado");
  const clientById = new Map(clients.map((c) => [c.id, c]));
  const prevista = signed.reduce((sum, c) => sum + c.monthlyValue, 0);
  const recebida = billingRecords.reduce((sum, r) => {
    const client = clientById.get(r.clientId);
    if (!client) return sum;
    return deriveBillingStatus(r, client) === "recebido" ? sum + r.amount : sum;
  }, 0);
  const emAberto = Math.max(prevista - recebida, 0);

  return [
    { label: "Prevista", value: prevista },
    { label: "Recebida", value: recebida },
    { label: "Em aberto", value: emAberto },
  ];
}

const COST_CATEGORIES: CashFlowCategory[] = ["equipe", "ferramentas", "impostos", "freelancer", "outro"];

export interface CostCompositionDatum {
  category: CashFlowCategory;
  label: string;
  value: number;
}

export function getCostComposition(cashFlowEntries: CashFlowEntry[], referenceMonth: string): CostCompositionDatum[] {
  const monthSaidas = cashFlowEntries.filter((e) => e.type === "saida" && e.date.startsWith(referenceMonth));
  return COST_CATEGORIES.map((category) => ({
    category,
    label: CASH_FLOW_CATEGORY_LABEL[category],
    value: monthSaidas.filter((e) => e.category === category).reduce((sum, e) => sum + e.amount, 0),
  })).filter((d) => d.value > 0);
}

export interface BillingStatusDatum {
  status: BillingStatus;
  label: string;
  count: number;
}

const BILLING_STATUS_ORDER: BillingStatus[] = ["recebido", "a_vencer", "vence_hoje", "pendente", "em_atraso", "pausado", "cancelado"];

export function getBillingStatusDistribution(billingRecords: ClientBillingRecord[], clients: Client[]): BillingStatusDatum[] {
  const clientById = new Map(clients.map((c) => [c.id, c]));
  const statuses = billingRecords
    .map((r) => {
      const client = clientById.get(r.clientId);
      return client ? deriveBillingStatus(r, client) : null;
    })
    .filter((s): s is BillingStatus => s !== null);

  return BILLING_STATUS_ORDER.map((status) => ({
    status,
    label: BILLING_STATUS_LABEL[status],
    count: statuses.filter((s) => s === status).length,
  })).filter((d) => d.count > 0);
}

export interface MonthlyEvolutionDatum {
  month: string;
  receita: number;
  custos: number;
  saldo: number;
}

/**
 * Últimos 4 meses (incluindo o atual). Só o mês corrente vem de dado real
 * (contratos assinados + caixa); os 3 meses anteriores são a MESMA base
 * projetada para trás (estimativa explícita, rotulada como tal na UI) — não
 * temos histórico real de caixa/contratos anteriores nesta fase.
 */
export function getMonthlyEvolution(contracts: Contract[], cashFlowEntries: CashFlowEntry[], referenceMonth: string): MonthlyEvolutionDatum[] {
  const receita = contracts.filter((c) => c.status === "assinado").reduce((sum, c) => sum + c.monthlyValue, 0);
  const custos = cashFlowEntries.filter((e) => e.type === "saida" && e.date.startsWith(referenceMonth)).reduce((sum, e) => sum + e.amount, 0);

  const [year, month] = referenceMonth.split("-").map(Number);
  const months: MonthlyEvolutionDatum[] = [];
  for (let i = 3; i >= 0; i--) {
    const d = new Date(year, month - 1 - i, 1);
    const label = d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" });
    months.push({ month: label, receita, custos, saldo: receita - custos });
  }
  return months;
}

export interface RevenueByClientDatum {
  clientId: string;
  clientName: string;
  value: number;
}

export function getRevenueByClient(contracts: Contract[], clients: Client[]): RevenueByClientDatum[] {
  const clientById = new Map(clients.map((c) => [c.id, c]));
  return contracts
    .filter((c) => c.status === "assinado")
    .map((c) => ({ clientId: c.clientId, clientName: clientById.get(c.clientId)?.name ?? "—", value: c.monthlyValue }))
    .sort((a, b) => b.value - a.value);
}

export interface ContractStatusDatum {
  status: ContractStatus;
  label: string;
  count: number;
}

export function getContractStatusDistribution(contracts: Contract[]): ContractStatusDatum[] {
  return CONTRACT_STATUS_ORDER.map((status) => ({
    status,
    label: CONTRACT_STATUS_LABEL[status],
    count: contracts.filter((c) => c.status === status).length,
  })).filter((d) => d.count > 0);
}

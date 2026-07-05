"use client";

import { useMemo } from "react";
import { useData } from "@/lib/store/data-context";
import { currentReferenceMonth, getBillingSummary } from "@/lib/billing";
import { getRevenueComparison } from "@/lib/financial-analytics";
import { ChartCard } from "@/components/charts/ChartCard";
import { FinancialStatCard } from "./FinancialStatCard";
import { RevenueComparisonChart } from "./charts/RevenueComparisonChart";
import { CostCompositionChart } from "./charts/CostCompositionChart";
import { BillingStatusChart } from "./charts/BillingStatusChart";
import { MonthlyFinancialEvolutionChart } from "./charts/MonthlyFinancialEvolutionChart";
import { RevenueByClientChart } from "./charts/RevenueByClientChart";
import { ContractStatusChart } from "./charts/ContractStatusChart";

export function FinancialOverview() {
  const { clients, contracts, billingRecords, cashFlowEntries, quotes } = useData();
  const referenceMonth = currentReferenceMonth();

  const revenue = useMemo(() => getRevenueComparison(contracts, billingRecords, clients), [contracts, billingRecords, clients]);
  const billingSummary = useMemo(() => getBillingSummary(billingRecords, clients), [billingRecords, clients]);
  const activeContracts = contracts.filter((c) => c.status === "assinado").length;
  const awaitingSignature = contracts.filter((c) => c.status === "aguardando_assinatura").length;
  const approvedQuotes = quotes.filter((q) => q.status === "aprovado").length;

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-y-auto scrollbar-thin p-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <FinancialStatCard label="Receita prevista" value={`R$ ${revenue[0].value.toLocaleString("pt-BR")}`} />
        <FinancialStatCard label="Receita recebida" value={`R$ ${revenue[1].value.toLocaleString("pt-BR")}`} tone="success" />
        <FinancialStatCard label="Em aberto" value={`R$ ${revenue[2].value.toLocaleString("pt-BR")}`} tone={revenue[2].value > 0 ? "warning" : "default"} />
        <FinancialStatCard label="Contratos ativos" value={activeContracts} />
        <FinancialStatCard label="Aguardando assinatura" value={awaitingSignature} tone={awaitingSignature > 0 ? "warning" : "default"} />
        <FinancialStatCard label="Orçamentos aprovados" value={approvedQuotes} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Receita: prevista x recebida x em aberto" height={220}>
          <RevenueComparisonChart contracts={contracts} billingRecords={billingRecords} clients={clients} />
        </ChartCard>
        <ChartCard title="Composição de custos do mês" height={220}>
          <CostCompositionChart cashFlowEntries={cashFlowEntries} referenceMonth={referenceMonth} />
        </ChartCard>
        <ChartCard title="Status das cobranças" height={220}>
          <BillingStatusChart billingRecords={billingRecords} clients={clients} />
        </ChartCard>
        <ChartCard title="Evolução financeira mensal" height={220}>
          <MonthlyFinancialEvolutionChart contracts={contracts} cashFlowEntries={cashFlowEntries} referenceMonth={referenceMonth} />
        </ChartCard>
        <ChartCard title="Receita por cliente" height={240}>
          <RevenueByClientChart contracts={contracts} clients={clients} />
        </ChartCard>
        <ChartCard title="Contratos por status" height={220}>
          <ContractStatusChart contracts={contracts} />
        </ChartCard>
      </div>

      {billingSummary.overdue > 0 && (
        <p className="text-xs text-destructive">{billingSummary.overdue} cobrança(s) em atraso este mês — veja a aba Cobranças.</p>
      )}
    </div>
  );
}

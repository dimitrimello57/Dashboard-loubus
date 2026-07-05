"use client";

import { Topbar } from "@/components/layout/Topbar";
import { RequireFinanceiroAccess } from "@/components/layout/RequireFinanceiroAccess";
import { BillingTable } from "@/components/financeiro/BillingTable";
import { ServicesTable } from "@/components/financeiro/ServicesTable";
import { ServiceCalculator } from "@/components/financeiro/ServiceCalculator";
import { QuotesTable } from "@/components/financeiro/QuotesTable";
import { ContractsTable } from "@/components/financeiro/ContractsTable";
import { CashFlowTable } from "@/components/financeiro/CashFlowTable";
import { TeamPaymentsTable } from "@/components/financeiro/TeamPaymentsTable";
import { FinancialOverview } from "@/components/financeiro/FinancialOverview";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function FinanceiroPage() {
  return (
    <RequireFinanceiroAccess>
      <Topbar breadcrumbs={[{ label: "Financeiro" }]} />
      <Tabs defaultValue="visao-geral" className="flex flex-1 flex-col overflow-hidden">
        <div className="overflow-x-auto border-b border-border px-4">
          <TabsList>
            <TabsTrigger value="visao-geral">Visão Geral</TabsTrigger>
            <TabsTrigger value="cobrancas">Cobranças</TabsTrigger>
            <TabsTrigger value="servicos">Serviços</TabsTrigger>
            <TabsTrigger value="calculadora">Calculadora</TabsTrigger>
            <TabsTrigger value="orcamentos">Orçamentos</TabsTrigger>
            <TabsTrigger value="contratos">Contratos</TabsTrigger>
            <TabsTrigger value="caixa">Caixa</TabsTrigger>
            <TabsTrigger value="pagamentos">Pagamentos da Equipe</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="visao-geral" className="flex flex-1 overflow-hidden">
          <FinancialOverview />
        </TabsContent>

        <TabsContent value="cobrancas" className="flex flex-1 overflow-hidden">
          <BillingTable />
        </TabsContent>

        <TabsContent value="servicos" className="flex flex-1 overflow-hidden">
          <ServicesTable />
        </TabsContent>

        <TabsContent value="calculadora" className="flex flex-1 overflow-hidden">
          <ServiceCalculator />
        </TabsContent>

        <TabsContent value="orcamentos" className="flex flex-1 overflow-hidden">
          <QuotesTable />
        </TabsContent>

        <TabsContent value="contratos" className="flex flex-1 overflow-hidden">
          <ContractsTable />
        </TabsContent>

        <TabsContent value="caixa" className="flex flex-1 overflow-hidden">
          <CashFlowTable />
        </TabsContent>

        <TabsContent value="pagamentos" className="flex flex-1 overflow-hidden">
          <TeamPaymentsTable />
        </TabsContent>
      </Tabs>
    </RequireFinanceiroAccess>
  );
}

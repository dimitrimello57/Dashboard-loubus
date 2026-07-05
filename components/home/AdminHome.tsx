"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useData } from "@/lib/store/data-context";
import { Task } from "@/lib/types";
import { STATUS_LABEL, HomeViewMode } from "@/lib/constants";
import { clientById } from "@/lib/mock-data/clients";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { Activity, Wallet, Users, AlertTriangle } from "lucide-react";
import { HomeViewToggle } from "./HomeViewToggle";
import { ChartCard } from "@/components/charts/ChartCard";
import { OperationStatusChart } from "@/components/charts/OperationStatusChart";
import { TasksByResponsibleChart } from "@/components/charts/TasksByResponsibleChart";
import { FinancialSummaryChart } from "@/components/charts/FinancialSummaryChart";
import { ClientStatusChart } from "@/components/charts/ClientStatusChart";
import { BottlenecksChart } from "@/components/charts/BottlenecksChart";
import { getFinancialSummary, getOperationTotals, getWorkloadByResponsible } from "@/lib/analytics";
import { getBillingSummary } from "@/lib/billing";

const VIEW_MODE_KEY = "loubus.adminHomeViewMode";

function StatTile({ label, value, tone }: { label: string; value: string | number; tone?: "default" | "warning" | "destructive" | "success" }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-md border border-border p-3">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span
        className={
          "text-xl font-semibold " +
          (tone === "warning"
            ? "text-warning"
            : tone === "destructive"
            ? "text-destructive"
            : tone === "success"
            ? "text-success"
            : "text-foreground")
        }
      >
        {value}
      </span>
    </div>
  );
}

export function AdminHome() {
  const { tasks, clients, users, billingRecords, contracts, quotes } = useData();
  const [viewMode, setViewMode] = useState<HomeViewMode>("misto");

  useEffect(() => {
    const stored = window.localStorage.getItem(VIEW_MODE_KEY) as HomeViewMode | null;
    if (stored === "cards" || stored === "graficos" || stored === "misto") setViewMode(stored);
  }, []);

  const changeViewMode = (v: HomeViewMode) => {
    setViewMode(v);
    window.localStorage.setItem(VIEW_MODE_KEY, v);
  };

  const showCards = viewMode === "cards" || viewMode === "misto";
  const showCharts = viewMode === "graficos" || viewMode === "misto";
  const chartHeight = viewMode === "graficos" ? 280 : 180;

  const totals = getOperationTotals(tasks);
  const financial = useMemo(() => getFinancialSummary(clients, billingRecords), [clients, billingRecords]);
  const billing = useMemo(() => getBillingSummary(billingRecords, clients), [billingRecords, clients]);
  const awaitingSignature = contracts.filter((c) => c.status === "aguardando_assinatura").length;
  const approvedQuotesAwaitingContract = quotes.filter((q) => q.status === "aprovado").length;

  const pausedClients = clients.filter((c) => c.commercialStatus === "pausado");
  const atRiskClients = clients.filter((c) => c.commercialStatus === "em_risco");
  const activeClientsCount = clients.filter((c) => c.commercialStatus === "ativo").length;
  const nearingExpiry = clients.filter(
    (c) => differenceInCalendarDays(parseISO(c.contractEndDate), new Date()) <= 60 && differenceInCalendarDays(parseISO(c.contractEndDate), new Date()) >= 0
  );

  const workload = useMemo(() => getWorkloadByResponsible(tasks, users).slice(0, 4), [tasks, users]);

  const alteracoesPorCliente = useMemo(() => {
    const counts = new Map<string, number>();
    tasks
      .filter((t) => t.status === "alteracao")
      .forEach((t) => counts.set(t.clientId, (counts.get(t.clientId) ?? 0) + 1));
    return Array.from(counts.entries())
      .map(([clientId, count]) => ({ client: clientById(clientId), count }))
      .sort((a, b) => b.count - a.count);
  }, [tasks]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <HomeViewToggle value={viewMode} onChange={changeViewMode} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" /> Termômetro da Operação
            </CardTitle>
            <CardDescription>Visão geral do volume de demandas em andamento.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {showCards && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <StatTile label="Tarefas abertas" value={totals.open} />
                <StatTile label="Atrasadas" value={totals.overdue} tone={totals.overdue > 0 ? "destructive" : "default"} />
                <StatTile label="Concluídas na semana" value={totals.doneThisWeek} tone="success" />
                <StatTile label="Em revisão interna" value={totals.inInternalReview} />
                <StatTile label="Aguardando cliente" value={totals.awaitingClient} tone="warning" />
              </div>
            )}
            {showCharts && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <ChartCard title="Tarefas por status" height={chartHeight}>
                  <OperationStatusChart tasks={tasks} />
                </ChartCard>
                <ChartCard title="Tarefas por responsável" height={chartHeight}>
                  <TasksByResponsibleChart tasks={tasks} users={users} />
                </ChartCard>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-success" /> Saúde Financeira
            </CardTitle>
            <CardDescription>Resumo do módulo Financeiro completo — veja todos os detalhes na aba Financeiro.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {showCards && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <StatTile label="Receita prevista" value={`R$ ${financial.projectedRevenue.toLocaleString("pt-BR")}`} />
                <StatTile label="Receita recebida" value={`R$ ${financial.receivedRevenue.toLocaleString("pt-BR")}`} tone="success" />
                <StatTile label="Custos fixos" value={`R$ ${financial.fixedCosts.toLocaleString("pt-BR")}`} />
                <StatTile label="Pagamentos equipe" value={`R$ ${financial.teamPayments.toLocaleString("pt-BR")}`} />
                <StatTile
                  label="Saldo previsto"
                  value={`R$ ${financial.projectedBalance.toLocaleString("pt-BR")}`}
                  tone={financial.projectedBalance >= 0 ? "success" : "destructive"}
                />
                <StatTile label="Cobranças vencendo em 2 dias" value={billing.dueSoon} tone={billing.dueSoon > 0 ? "warning" : "default"} />
                <StatTile label="Cobranças vencendo hoje" value={billing.dueToday} tone={billing.dueToday > 0 ? "warning" : "default"} />
                <StatTile label="Cobranças em atraso" value={billing.overdue} tone={billing.overdue > 0 ? "destructive" : "default"} />
                <StatTile
                  label="Contratos aguardando assinatura"
                  value={awaitingSignature}
                  tone={awaitingSignature > 0 ? "warning" : "default"}
                />
                <StatTile label="Orçamentos aprovados aguardando contrato" value={approvedQuotesAwaitingContract} />
              </div>
            )}
            {showCharts && (
              <ChartCard title="Receita, custos e saldo" height={chartHeight}>
                <FinancialSummaryChart clients={clients} billingRecords={billingRecords} />
              </ChartCard>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" /> CRM Ativo
            </CardTitle>
            <CardDescription>Panorama da carteira de clientes.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {showCards && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <StatTile label="Clientes ativos" value={activeClientsCount} tone="success" />
                <StatTile label="Pausados" value={pausedClients.length} />
                <StatTile label="Em risco de churn" value={atRiskClients.length} tone={atRiskClients.length > 0 ? "warning" : "default"} />
                <StatTile label="Contratos vencendo (60d)" value={nearingExpiry.length} tone={nearingExpiry.length > 0 ? "warning" : "default"} />
                <StatTile label="Faturamento previsto" value={`R$ ${financial.projectedRevenue.toLocaleString("pt-BR")}`} />
              </div>
            )}
            {showCharts && (
              <ChartCard title="Clientes por status" height={chartHeight}>
                <ClientStatusChart clients={clients} />
              </ChartCard>
            )}
            <Link href="/crm" className="text-xs font-medium text-primary hover:underline">
              Ver CRM completo →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" /> Gargalos da Semana
            </CardTitle>
            <CardDescription>Demandas paradas há mais tempo, sobrecarga e clientes com mais alterações.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {showCards && !showCharts && (
              <BottlenecksTextList tasks={tasks} />
            )}
            {showCharts && (
              <ChartCard title="Paradas há mais tempo (dias no status atual)" height={chartHeight}>
                <BottlenecksChart tasks={tasks} />
              </ChartCard>
            )}
            {showCards && (
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Carga por responsável</p>
                <div className="flex flex-col gap-1">
                  {workload.map(({ userId, name, count }) => (
                    <div key={userId} className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm">
                      <span>{name}</span>
                      <Badge variant={count >= 3 ? "warning" : "outline"}>{count} tarefas</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {showCards && alteracoesPorCliente.length > 0 && (
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Mais alterações por cliente</p>
                <div className="flex flex-col gap-1">
                  {alteracoesPorCliente.map(({ client, count }) => (
                    <div key={client?.id} className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm">
                      <span>{client?.name}</span>
                      <Badge variant="outline">{count} em alteração</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function BottlenecksTextList({ tasks }: { tasks: Task[] }) {
  const bottlenecks = useMemo(() => {
    return [...tasks]
      .filter((t) => t.status !== "concluido")
      .sort((a, b) => differenceInCalendarDays(new Date(), parseISO(b.statusChangedAt)) - differenceInCalendarDays(new Date(), parseISO(a.statusChangedAt)))
      .slice(0, 5);
  }, [tasks]);

  return (
    <div>
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Paradas há mais tempo</p>
      <div className="flex flex-col gap-1">
        {bottlenecks.map((t) => (
          <Link
            key={t.id}
            href={`/projetos?task=${t.id}`}
            className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-muted"
          >
            <span className="truncate">
              {t.autoCode} · {t.title}
            </span>
            <Badge variant="outline">
              {differenceInCalendarDays(new Date(), parseISO(t.statusChangedAt))}d em {STATUS_LABEL[t.status]}
            </Badge>
          </Link>
        ))}
      </div>
    </div>
  );
}

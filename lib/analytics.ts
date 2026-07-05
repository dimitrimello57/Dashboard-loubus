// Seletores de agregação para os gráficos da Home Admin.
// Recebem sempre os arrays AO VIVO de useData() (nunca os imports estáticos de
// lib/mock-data/*), para que qualquer mutação em lib/store/data-context.tsx
// (mover status, criar tarefa/cliente...) recalcule os gráficos via useMemo
// nos componentes que chamam essas funções — sem isso os gráficos ficariam
// presos no snapshot inicial dos dados mockados.
import { differenceInCalendarDays, parseISO } from "date-fns";
import { Client, ClientCommercialStatus, ClientBillingRecord, Task, TaskStatus, User } from "@/lib/types";
import { COMMERCIAL_STATUS_LABEL, STATUS_LABEL, STATUS_ORDER } from "@/lib/constants";
import { isOverdue } from "@/lib/utils";
import { deriveBillingStatus } from "@/lib/billing";

export interface StatusCount {
  status: TaskStatus;
  label: string;
  count: number;
}

export function getStatusDistribution(tasks: Task[]): StatusCount[] {
  return STATUS_ORDER.map((status) => ({
    status,
    label: STATUS_LABEL[status],
    count: tasks.filter((t) => t.status === status).length,
  }));
}

export interface ResponsibleWorkload {
  userId: string;
  name: string;
  count: number;
}

export function getWorkloadByResponsible(tasks: Task[], users: User[]): ResponsibleWorkload[] {
  const open = tasks.filter((t) => t.status !== "concluido");
  const counts = new Map<string, number>();
  open.forEach((t) => t.assigneeIds.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1)));
  return users
    .map((u) => ({ userId: u.id, name: u.name.split(" ")[0], count: counts.get(u.id) ?? 0 }))
    .filter((w) => w.count > 0)
    .sort((a, b) => b.count - a.count);
}

export interface FinancialBarDatum {
  label: string;
  value: number;
}

export interface FinancialSummary {
  projectedRevenue: number;
  receivedRevenue: number;
  fixedCosts: number;
  teamPayments: number;
  projectedBalance: number;
  bars: FinancialBarDatum[];
}

export function getFinancialSummary(clients: Client[], billingRecords: ClientBillingRecord[] = []): FinancialSummary {
  const activeClients = clients.filter((c) => c.commercialStatus === "ativo");
  const projectedRevenue = activeClients.reduce((sum, c) => sum + c.monthlyFee, 0);
  const receivedRevenue = billingRecords.reduce((sum, record) => {
    const client = clients.find((c) => c.id === record.clientId);
    if (!client) return sum;
    return deriveBillingStatus(record, client) === "recebido" ? sum + record.amount : sum;
  }, 0);
  const fixedCosts = Math.round(projectedRevenue * 0.35);
  const teamPayments = Math.round(projectedRevenue * 0.3);
  const projectedBalance = projectedRevenue - fixedCosts - teamPayments;

  return {
    projectedRevenue,
    receivedRevenue,
    fixedCosts,
    teamPayments,
    projectedBalance,
    bars: [
      { label: "Receita prevista", value: projectedRevenue },
      { label: "Receita recebida", value: receivedRevenue },
      { label: "Custos fixos", value: fixedCosts },
      { label: "Pagamentos equipe", value: teamPayments },
      { label: "Saldo previsto", value: projectedBalance },
    ],
  };
}

export interface ClientStatusCount {
  status: ClientCommercialStatus;
  label: string;
  count: number;
}

// A Home Admin só mostra os 4 estágios "pós-venda" (o gráfico é sobre saúde
// da carteira ativa, não sobre funil comercial — o funil completo fica na
// Visão Geral Financeira/CRM).
const CLIENT_HEALTH_ORDER: ClientCommercialStatus[] = ["ativo", "em_risco", "pausado", "cancelado"];

export function getClientStatusDistribution(clients: Client[]): ClientStatusCount[] {
  return CLIENT_HEALTH_ORDER.map((status) => ({
    status,
    label: COMMERCIAL_STATUS_LABEL[status],
    count: clients.filter((c) => c.commercialStatus === status).length,
  }));
}

export interface BottleneckItem {
  taskId: string;
  code: string;
  title: string;
  daysInStatus: number;
  status: TaskStatus;
  statusLabel: string;
}

export function getBottlenecks(tasks: Task[], limit = 5): BottleneckItem[] {
  return [...tasks]
    .filter((t) => t.status !== "concluido")
    .sort(
      (a, b) =>
        differenceInCalendarDays(new Date(), parseISO(b.statusChangedAt)) -
        differenceInCalendarDays(new Date(), parseISO(a.statusChangedAt))
    )
    .slice(0, limit)
    .map((t) => ({
      taskId: t.id,
      code: t.autoCode,
      title: t.title,
      daysInStatus: differenceInCalendarDays(new Date(), parseISO(t.statusChangedAt)),
      status: t.status,
      statusLabel: STATUS_LABEL[t.status],
    }));
}

export function getOperationTotals(tasks: Task[]) {
  const open = tasks.filter((t) => t.status !== "concluido");
  return {
    open: open.length,
    overdue: open.filter((t) => isOverdue(t.deadline)).length,
    doneThisWeek: tasks.filter(
      (t) => t.status === "concluido" && differenceInCalendarDays(new Date(), parseISO(t.statusChangedAt)) <= 7
    ).length,
    inInternalReview: tasks.filter((t) => t.status === "revisao_interna").length,
    awaitingClient: tasks.filter((t) => t.status === "aguardando_cliente").length,
  };
}

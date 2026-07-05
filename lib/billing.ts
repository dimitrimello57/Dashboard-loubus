// Cobranças recorrentes (Financeiro > Cobranças). O `status` de um registro
// NUNCA é editado à mão — é sempre recalculado a partir de dueDate/paidAt/
// commercialStatus do cliente via deriveBillingStatus(). Só paidAt e
// reminderGeneratedAt/By mudam por ação do usuário (ver
// lib/store/data-context.tsx::markBillingReceived/generateReminder).
import { differenceInCalendarDays, endOfMonth, format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { BillingStatus, Client, ClientBillingRecord, Contract } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function currentReferenceMonth(date = new Date()): string {
  return format(date, "yyyy-MM");
}

function dueDateForMonth(billingDay: number, referenceMonth: string): string {
  const [year, month] = referenceMonth.split("-").map(Number);
  const monthStart = new Date(year, month - 1, 1);
  const lastDayOfMonth = endOfMonth(monthStart).getDate();
  const day = Math.min(billingDay, lastDayOfMonth);
  return format(new Date(year, month - 1, day), "yyyy-MM-dd");
}

/** Único lugar que decide o status de uma cobrança — nunca armazenar/editar status manualmente. */
export function deriveBillingStatus(
  record: Pick<ClientBillingRecord, "dueDate" | "paidAt">,
  client: Pick<Client, "commercialStatus">,
  today: Date = new Date()
): BillingStatus {
  if (client.commercialStatus === "pausado") return "pausado";
  if (client.commercialStatus === "cancelado") return "cancelado";
  if (record.paidAt) return "recebido";

  const diff = differenceInCalendarDays(parseISO(record.dueDate), today);
  if (diff < 0) return "em_atraso";
  if (diff === 0) return "vence_hoje";
  if (diff <= 2) return "a_vencer";
  return "pendente";
}

/**
 * Gera 1 registro de cobrança por CONTRATO ASSINADO (não mais por cliente
 * direto) — só entra em cobrança quem tem Contract.status === "assinado".
 * Um cliente pausado/cancelado com contrato assinado ainda gera o registro
 * (mantém o histórico completo — ver deriveBillingStatus), mas os 5 estágios
 * de pré-venda (lead...aguardando_assinatura) nunca geram cobrança porque
 * nunca têm um contrato assinado.
 */
export function generateBillingRecords(contracts: Contract[], clients: Client[], referenceMonth: string): ClientBillingRecord[] {
  const now = new Date().toISOString();
  const clientById = new Map(clients.map((c) => [c.id, c]));
  return contracts
    .filter((contract) => contract.status === "assinado")
    .map((contract) => {
      const client = clientById.get(contract.clientId);
      if (!client) return null;
      const dueDate = dueDateForMonth(contract.billingDay, referenceMonth);
      const record: ClientBillingRecord = {
        id: `bill-${contract.id}-${referenceMonth}`,
        clientId: contract.clientId,
        contractId: contract.id,
        referenceMonth,
        amount: contract.monthlyValue,
        dueDate,
        billingDay: contract.billingDay,
        status: "pendente",
        createdAt: now,
        updatedAt: now,
      };
      record.status = deriveBillingStatus(record, client);
      return record;
    })
    .filter((r): r is ClientBillingRecord => r !== null);
}

export interface BillingSummary {
  dueSoon: number;
  dueToday: number;
  overdue: number;
  totalExpected: number;
  totalReceived: number;
}

/** Números para a Home Admin — só considera clientes ativos/em risco (cobrança realmente em andamento). */
export function getBillingSummary(records: ClientBillingRecord[], clients: Client[]): BillingSummary {
  const clientById = new Map(clients.map((c) => [c.id, c]));
  const activeRecords = records
    .map((r) => ({ record: r, client: clientById.get(r.clientId) }))
    .filter((x): x is { record: ClientBillingRecord; client: Client } => Boolean(x.client))
    .filter(({ client }) => client.commercialStatus === "ativo" || client.commercialStatus === "em_risco")
    .map(({ record, client }) => ({ record, status: deriveBillingStatus(record, client) }));

  return {
    dueSoon: activeRecords.filter((r) => r.status === "a_vencer").length,
    dueToday: activeRecords.filter((r) => r.status === "vence_hoje").length,
    overdue: activeRecords.filter((r) => r.status === "em_atraso").length,
    totalExpected: activeRecords.reduce((sum, r) => sum + r.record.amount, 0),
    totalReceived: activeRecords.filter((r) => r.status === "recebido").reduce((sum, r) => sum + r.record.amount, 0),
  };
}

export function buildReminderMessage(client: Client, record: ClientBillingRecord): string {
  const monthLabel = format(parseISO(`${record.referenceMonth}-01`), "MMMM 'de' yyyy", { locale: ptBR });
  return `Olá, ${client.name}. Tudo bem?

Passando para lembrar sobre o pagamento recorrente dos serviços da Loubus referente ao mês de ${monthLabel}.

Valor: R$ ${record.amount.toLocaleString("pt-BR")}
Vencimento: ${formatDate(record.dueDate)}

Qualquer dúvida, fico à disposição.

Atenciosamente,
Loubus BR`;
}

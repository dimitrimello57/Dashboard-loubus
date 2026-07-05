import { CashFlowEntry } from "@/lib/types";
import { contracts } from "@/lib/mock-data/contracts";
import { currentReferenceMonth } from "@/lib/billing";

const referenceMonth = currentReferenceMonth();

function dueDateForMonth(billingDay: number): string {
  const [year, month] = referenceMonth.split("-").map(Number);
  return new Date(year, month - 1, billingDay).toISOString().slice(0, 10);
}

// 1 lançamento "recorrente" de entrada por contrato assinado, mês de
// referência atual (mesma fonte que Financeiro > Cobranças — ver
// lib/billing.ts). Nenhum está "realizado" ainda porque nenhum billingDay do
// mês corrente já passou nos dados mockados (mesma regra de
// deriveBillingStatus, sem duplicar lógica de status aqui).
const recorrentes: CashFlowEntry[] = contracts
  .filter((c) => c.status === "assinado")
  .map((c) => ({
    id: `cf-recorrente-${c.id}-${referenceMonth}`,
    type: "entrada",
    category: "recorrente",
    clientId: c.clientId,
    contractId: c.id,
    amount: c.monthlyValue,
    date: dueDateForMonth(c.billingDay),
    description: `Mensalidade recorrente — contrato ${c.id}`,
    status: "previsto",
    createdBy: "u-rodrigo",
    createdAt: `${referenceMonth}-01T09:00:00.000Z`,
  }));

const saidas: CashFlowEntry[] = [
  {
    id: "cf-ferramentas-1",
    type: "saida",
    category: "ferramentas",
    amount: 890,
    date: `${referenceMonth}-01`,
    description: "Assinaturas de software (design, agendamento, IA)",
    status: "realizado",
    createdBy: "u-rodrigo",
    createdAt: `${referenceMonth}-01T09:00:00.000Z`,
  },
  {
    id: "cf-impostos-1",
    type: "saida",
    category: "impostos",
    amount: 4200,
    date: `${referenceMonth}-10`,
    description: "DAS / Simples Nacional",
    status: "previsto",
    createdBy: "u-rodrigo",
    createdAt: `${referenceMonth}-01T09:00:00.000Z`,
  },
  {
    id: "cf-freelancer-1",
    type: "saida",
    category: "freelancer",
    clientId: "c-futura",
    amount: 600,
    date: `${referenceMonth}-05`,
    description: "Filmagem freelancer — vídeo institucional Futura",
    status: "previsto",
    createdBy: "u-rodrigo",
    createdAt: `${referenceMonth}-02T09:00:00.000Z`,
  },
  {
    id: "cf-outro-1",
    type: "saida",
    category: "outro",
    amount: 350,
    date: `${referenceMonth}-03`,
    description: "Material de escritório",
    status: "realizado",
    createdBy: "u-rodrigo",
    createdAt: `${referenceMonth}-03T09:00:00.000Z`,
  },
];

export const cashFlowEntries: CashFlowEntry[] = [...recorrentes, ...saidas];

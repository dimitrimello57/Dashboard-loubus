import { Contract, ContractActivityLog } from "@/lib/types";

// Um contrato assinado por cliente (os 9 clientes que hoje já aparecem em
// Financeiro > Cobranças, incluindo o pausado — pausar é um estado do
// cliente, não um cancelamento do contrato) — preserva a demo existente,
// agora vinda de um Contract de verdade em vez de Client direto (ver
// lib/billing.ts). monthlyValue/billingDay são herdados de
// Client.monthlyFee/billingDay no momento da assinatura (podem divergir do
// ServiceQuote.finalPrice — negociação final pode diferir do orçamento
// inicial, como na vida real).
export const contracts: Contract[] = [
  {
    id: "ctr-nover",
    clientId: "c-nover",
    quoteId: "q-nover",
    templateId: "tpl-padrao",
    monthlyValue: 9800,
    billingDay: 5,
    startDate: "2024-03-01",
    status: "assinado",
    pdfUrl: "data:contract-pdf/ctr-nover",
    signedFileUrl: "https://drive.google.com/file/d/nover-invest-contrato",
    sentAt: "2024-02-26T14:00:00.000Z",
    signedAt: "2024-02-28T09:30:00.000Z",
    createdBy: "u-bianca",
    createdAt: "2024-02-25T10:00:00.000Z",
    updatedAt: "2024-02-28T09:30:00.000Z",
  },
  {
    id: "ctr-fabrica",
    clientId: "c-fabrica",
    quoteId: "q-fabrica",
    templateId: "tpl-padrao",
    monthlyValue: 6500,
    billingDay: 10,
    startDate: "2023-08-01",
    status: "assinado",
    pdfUrl: "data:contract-pdf/ctr-fabrica",
    signedFileUrl: "https://drive.google.com/file/d/fabrica-premium-contrato",
    sentAt: "2023-07-26T14:00:00.000Z",
    signedAt: "2023-07-30T09:30:00.000Z",
    createdBy: "u-bianca",
    createdAt: "2023-07-25T10:00:00.000Z",
    updatedAt: "2023-07-30T09:30:00.000Z",
  },
  {
    id: "ctr-silvernet",
    clientId: "c-silvernet",
    quoteId: "q-silvernet",
    templateId: "tpl-padrao",
    monthlyValue: 4200,
    billingDay: 15,
    startDate: "2024-01-15",
    status: "assinado",
    pdfUrl: "data:contract-pdf/ctr-silvernet",
    sentAt: "2024-01-11T14:00:00.000Z",
    signedAt: "2024-01-14T09:30:00.000Z",
    createdBy: "u-bianca",
    createdAt: "2024-01-10T10:00:00.000Z",
    updatedAt: "2024-01-14T09:30:00.000Z",
  },
  {
    id: "ctr-alexandre",
    clientId: "c-alexandre",
    quoteId: "q-alexandre",
    templateId: "tpl-padrao",
    monthlyValue: 5200,
    billingDay: 8,
    startDate: "2024-05-01",
    status: "assinado",
    pdfUrl: "data:contract-pdf/ctr-alexandre",
    sentAt: "2024-04-26T14:00:00.000Z",
    signedAt: "2024-04-30T09:30:00.000Z",
    createdBy: "u-bianca",
    createdAt: "2024-04-25T10:00:00.000Z",
    updatedAt: "2024-04-30T09:30:00.000Z",
  },
  {
    id: "ctr-lorena",
    clientId: "c-lorena",
    quoteId: "q-lorena",
    templateId: "tpl-padrao",
    monthlyValue: 4800,
    billingDay: 12,
    startDate: "2024-02-01",
    status: "assinado",
    pdfUrl: "data:contract-pdf/ctr-lorena",
    sentAt: "2024-01-26T14:00:00.000Z",
    signedAt: "2024-01-30T09:30:00.000Z",
    createdBy: "u-bianca",
    createdAt: "2024-01-25T10:00:00.000Z",
    updatedAt: "2024-01-30T09:30:00.000Z",
  },
  {
    id: "ctr-neolabs",
    clientId: "c-neolabs",
    quoteId: "q-neolabs",
    templateId: "tpl-padrao",
    monthlyValue: 7400,
    billingDay: 20,
    startDate: "2024-09-01",
    status: "assinado",
    pdfUrl: "data:contract-pdf/ctr-neolabs",
    sentAt: "2024-08-26T14:00:00.000Z",
    signedAt: "2024-08-30T09:30:00.000Z",
    createdBy: "u-bianca",
    createdAt: "2024-08-25T10:00:00.000Z",
    updatedAt: "2024-08-30T09:30:00.000Z",
  },
  {
    id: "ctr-futura",
    clientId: "c-futura",
    quoteId: "q-futura",
    templateId: "tpl-padrao",
    monthlyValue: 5600,
    billingDay: 18,
    startDate: "2024-06-01",
    status: "assinado",
    pdfUrl: "data:contract-pdf/ctr-futura",
    sentAt: "2024-05-26T14:00:00.000Z",
    signedAt: "2024-05-30T09:30:00.000Z",
    createdBy: "u-bianca",
    createdAt: "2024-05-25T10:00:00.000Z",
    updatedAt: "2024-05-30T09:30:00.000Z",
  },
  {
    id: "ctr-mcm",
    clientId: "c-mcm",
    quoteId: "q-mcm",
    templateId: "tpl-padrao",
    monthlyValue: 6200,
    billingDay: 7,
    startDate: "2024-10-01",
    status: "assinado",
    pdfUrl: "data:contract-pdf/ctr-mcm",
    sentAt: "2024-09-26T14:00:00.000Z",
    signedAt: "2024-09-30T09:30:00.000Z",
    createdBy: "u-bianca",
    createdAt: "2024-09-25T10:00:00.000Z",
    updatedAt: "2024-09-30T09:30:00.000Z",
  },
  {
    id: "ctr-logbi",
    clientId: "c-logbi",
    quoteId: "q-logbi",
    templateId: "tpl-padrao",
    monthlyValue: 3800,
    billingDay: 25,
    startDate: "2024-04-01",
    status: "assinado",
    pdfUrl: "data:contract-pdf/ctr-logbi",
    sentAt: "2024-03-26T14:00:00.000Z",
    signedAt: "2024-03-30T09:30:00.000Z",
    createdBy: "u-bianca",
    createdAt: "2024-03-25T10:00:00.000Z",
    updatedAt: "2024-03-30T09:30:00.000Z",
  },
];

function activityLogsFor(contract: Contract): ContractActivityLog[] {
  const logs: ContractActivityLog[] = [
    { id: `${contract.id}-log-criado`, contractId: contract.id, userId: contract.createdBy, action: "criado", createdAt: contract.createdAt },
    { id: `${contract.id}-log-pdf`, contractId: contract.id, userId: contract.createdBy, action: "gerado_pdf", createdAt: contract.createdAt },
  ];
  if (contract.sentAt) {
    logs.push({ id: `${contract.id}-log-enviado`, contractId: contract.id, userId: contract.createdBy, action: "enviado", createdAt: contract.sentAt });
  }
  if (contract.signedFileUrl) {
    logs.push({ id: `${contract.id}-log-assinatura`, contractId: contract.id, userId: contract.createdBy, action: "assinatura_anexada", createdAt: contract.signedAt ?? contract.updatedAt });
  }
  if (contract.status === "assinado" && contract.signedAt) {
    logs.push({ id: `${contract.id}-log-assinado`, contractId: contract.id, userId: contract.createdBy, action: "marcado_assinado", createdAt: contract.signedAt });
  }
  return logs;
}

export const contractActivityLogs: ContractActivityLog[] = contracts.flatMap(activityLogsFor);

export const contractById = (id: string) => contracts.find((c) => c.id === id);

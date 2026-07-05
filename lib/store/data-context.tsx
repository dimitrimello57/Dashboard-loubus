"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  BillingReminderLog,
  CashFlowEntry,
  Client,
  ClientBillingRecord,
  Contract,
  ContractActivityLog,
  ContractStatus,
  PaymentReceipt,
  Service,
  ServiceQuote,
  ServiceQuoteItem,
  Task,
  TaskActivityLog,
  TaskComment,
  TaskStatus,
  TeamPayment,
} from "@/lib/types";
import { tasks as initialTasks } from "@/lib/mock-data/tasks";
import { clients as initialClients } from "@/lib/mock-data/clients";
import { projects as initialProjects } from "@/lib/mock-data/projects";
import { users as initialUsers } from "@/lib/mock-data/users";
import { tags as initialTags } from "@/lib/mock-data/tags";
import {
  comments as initialComments,
  activityLogs as initialLogs,
} from "@/lib/mock-data/comments-log";
import {
  billingRecords as initialBillingRecords,
  billingReminderLogs as initialBillingReminderLogs,
} from "@/lib/mock-data/billing";
import { services as initialServices } from "@/lib/mock-data/services";
import { quotes as initialQuotes } from "@/lib/mock-data/quotes";
import { contracts as initialContracts, contractActivityLogs as initialContractActivityLogs } from "@/lib/mock-data/contracts";
import { contractTemplates as initialContractTemplates } from "@/lib/mock-data/contract-templates";
import { cashFlowEntries as initialCashFlowEntries } from "@/lib/mock-data/cashflow";
import { teamPayments as initialTeamPayments, paymentReceipts as initialPaymentReceipts } from "@/lib/mock-data/team-payments";
import { deriveBillingStatus } from "@/lib/billing";
import { buildQuoteCalculation } from "@/lib/pricing";
import { PRESALE_COMMERCIAL_STATUSES } from "@/lib/constants";
import { canTransitionStatus, RuleCheck } from "@/lib/business-rules";
import { nextTaskCode } from "@/lib/utils";

interface DataState {
  tasks: Task[];
  clients: Client[];
  comments: TaskComment[];
  logs: TaskActivityLog[];
  billingRecords: ClientBillingRecord[];
  billingReminderLogs: BillingReminderLog[];
  services: Service[];
  quotes: ServiceQuote[];
  contracts: Contract[];
  contractActivityLogs: ContractActivityLog[];
  cashFlowEntries: CashFlowEntry[];
  teamPayments: TeamPayment[];
  paymentReceipts: PaymentReceipt[];
}

type NewClientInput = Pick<
  Client,
  | "name"
  | "segment"
  | "decisionMaker"
  | "email"
  | "whatsapp"
  | "city"
  | "state"
  | "monthlyFee"
  | "billingDay"
  | "contractStartDate"
  | "contractEndDate"
  | "internalOwnerId"
  | "driveUrl"
> &
  Partial<
    Pick<
      Client,
      "legalName" | "cnpj" | "notes" | "communicationGuidelines" | "visualGuidelines" | "deliveryFormats" | "contractUrl"
    >
  >;

type NewServiceInput = Pick<
  Service,
  "name" | "category" | "estimatedHours" | "internalHourlyCost" | "toolCost" | "aiCost" | "freelancerCost" | "suggestedPrice"
> &
  Partial<Pick<Service, "description">>;

interface NewQuoteInput {
  clientId: string;
  items: ServiceQuoteItem[];
  complexity: ServiceQuote["complexity"];
  urgency: ServiceQuote["urgency"];
  desiredMargin: number;
  discount: number;
  createdBy: string;
}

type NewCashFlowEntryInput = Pick<CashFlowEntry, "type" | "category" | "amount" | "date" | "status" | "createdBy"> &
  Partial<Pick<CashFlowEntry, "clientId" | "contractId" | "description">>;

type NewTeamPaymentInput = Pick<TeamPayment, "userId" | "amount" | "referenceMonth" | "paymentDate" | "createdBy"> &
  Partial<Pick<TeamPayment, "notes">>;

interface DataContextValue extends DataState {
  projects: typeof initialProjects;
  users: typeof initialUsers;
  tags: typeof initialTags;
  contractTemplates: typeof initialContractTemplates;
  moveTaskStatus: (taskId: string, next: TaskStatus, userId: string) => RuleCheck;
  updateTask: (taskId: string, patch: Partial<Task>, userId: string) => void;
  addComment: (taskId: string, userId: string, message: string) => void;
  addAttachment: (taskId: string, userId: string, name: string, url: string) => void;
  createTask: (input: Partial<Task> & { title: string; clientId: string; projectId: string }, userId: string) => Task;
  createClient: (input: NewClientInput) => Client;
  updateClient: (clientId: string, patch: Partial<Client>) => void;
  markBillingReceived: (recordId: string, userId: string, paidAt?: string) => void;
  generateReminder: (recordId: string, userId: string, message: string) => void;
  createService: (input: NewServiceInput) => Service;
  updateService: (serviceId: string, patch: Partial<Service>) => void;
  toggleServiceActive: (serviceId: string) => void;
  createQuote: (input: NewQuoteInput) => ServiceQuote;
  updateQuoteStatus: (quoteId: string, status: ServiceQuote["status"]) => void;
  convertQuoteToContract: (quoteId: string, templateId: string, userId: string) => Contract | null;
  createContract: (
    input: Pick<Contract, "clientId" | "templateId" | "monthlyValue" | "billingDay" | "startDate" | "createdBy"> &
      Partial<Pick<Contract, "quoteId">>
  ) => Contract;
  markContractPdfGenerated: (contractId: string, pdfUrl: string, userId: string) => void;
  markContractSent: (contractId: string, userId: string) => void;
  attachSignedContract: (contractId: string, fileUrl: string, userId: string) => void;
  markContractSigned: (contractId: string, userId: string) => void;
  addCashFlowEntry: (input: NewCashFlowEntryInput) => CashFlowEntry;
  markCashFlowRealized: (entryId: string) => void;
  registerTeamPayment: (input: NewTeamPaymentInput) => TeamPayment;
}

const DataContext = createContext<DataContextValue | null>(null);

function log(taskId: string, userId: string, action: TaskActivityLog["action"], oldValue?: string, newValue?: string): TaskActivityLog {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    taskId,
    userId,
    action,
    oldValue,
    newValue,
    createdAt: new Date().toISOString(),
  };
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DataState>({
    tasks: initialTasks,
    clients: initialClients,
    comments: initialComments,
    logs: initialLogs,
    billingRecords: initialBillingRecords,
    billingReminderLogs: initialBillingReminderLogs,
    services: initialServices,
    quotes: initialQuotes,
    contracts: initialContracts,
    contractActivityLogs: initialContractActivityLogs,
    cashFlowEntries: initialCashFlowEntries,
    teamPayments: initialTeamPayments,
    paymentReceipts: initialPaymentReceipts,
  });

  const moveTaskStatus = useCallback((taskId: string, next: TaskStatus, userId: string): RuleCheck => {
    let result: RuleCheck = { allowed: true };
    setState((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      if (!task) return prev;
      const check = canTransitionStatus(task, next);
      result = check;
      if (!check.allowed) return prev;

      const now = new Date().toISOString();
      const newLog = log(taskId, userId, "status_alterado", task.status, next);
      const extraLogs: TaskActivityLog[] = [newLog];
      if (next === "revisao_interna") extraLogs.push(log(taskId, userId, "revisao_solicitada"));
      if (next === "alteracao") extraLogs.push(log(taskId, userId, "alteracao_solicitada"));
      if (next === "concluido") extraLogs.push(log(taskId, userId, "concluida"));

      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, status: next, updatedAt: now, statusChangedAt: now } : t
        ),
        logs: [...prev.logs, ...extraLogs],
      };
    });
    return result;
  }, []);

  const updateTask = useCallback((taskId: string, patch: Partial<Task>, userId: string) => {
    setState((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      if (!task) return prev;
      const now = new Date().toISOString();
      const extraLogs: TaskActivityLog[] = [];
      if (patch.deliveryLink && patch.deliveryLink !== task.deliveryLink) {
        extraLogs.push(log(taskId, userId, "link_entrega_adicionado", task.deliveryLink, patch.deliveryLink));
      }
      if (patch.assigneeIds && JSON.stringify(patch.assigneeIds) !== JSON.stringify(task.assigneeIds)) {
        extraLogs.push(log(taskId, userId, "responsavel_alterado"));
      }
      return {
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...patch, updatedAt: now } : t)),
        logs: [...prev.logs, ...extraLogs],
      };
    });
  }, []);

  const addComment = useCallback((taskId: string, userId: string, message: string) => {
    setState((prev) => ({
      ...prev,
      comments: [
        ...prev.comments,
        {
          id: `cm-${Date.now()}`,
          taskId,
          userId,
          message,
          createdAt: new Date().toISOString(),
        },
      ],
      logs: [...prev.logs, log(taskId, userId, "comentario")],
    }));
  }, []);

  const addAttachment = useCallback((taskId: string, userId: string, name: string, url: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              attachments: [
                ...(t.attachments ?? []),
                { id: `att-${Date.now()}`, name, url, addedBy: userId, createdAt: new Date().toISOString() },
              ],
              updatedAt: new Date().toISOString(),
            }
          : t
      ),
    }));
  }, []);

  const createTask = useCallback(
    (input: Partial<Task> & { title: string; clientId: string; projectId: string }, userId: string): Task => {
      const now = new Date().toISOString();
      const newTask: Task = {
        id: `t-${Date.now()}`,
        autoCode: nextTaskCode(),
        status: "backlog",
        priority: "media",
        assigneeIds: [],
        tags: [],
        briefing: {
          objective: "",
          outputFormats: [],
          channels: [],
          copyText: "",
          visualDirection: [],
          references: [],
          criticalRequirements: [],
        },
        checklist: [],
        createdBy: userId,
        createdAt: now,
        updatedAt: now,
        statusChangedAt: now,
        ...input,
      };
      // Mantém o array estático de mock-data em sincronia (ver createClient).
      initialTasks.unshift(newTask);
      setState((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
        logs: [...prev.logs, log(newTask.id, userId, "criada")],
      }));
      return newTask;
    },
    []
  );

  const createClient = useCallback((input: NewClientInput): Client => {
    const newClient: Client = {
      id: `c-${Date.now()}`,
      status: "ativo",
      commercialStatus: "ativo",
      rateHistory: [],
      communicationGuidelines: [],
      visualGuidelines: [],
      deliveryFormats: [],
      legalName: input.name,
      cnpj: "",
      ...input,
    };
    // Mantém o array estático de mock-data em sincronia, já que alguns
    // componentes ainda usam os helpers clientById()/tasksByClient() lendo
    // diretamente de lib/mock-data/clients.ts.
    initialClients.push(newClient);
    setState((prev) => ({ ...prev, clients: [...prev.clients, newClient] }));
    return newClient;
  }, []);

  const updateClient = useCallback((clientId: string, patch: Partial<Client>) => {
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => (c.id === clientId ? { ...c, ...patch } : c)),
    }));
    // Mantém o array estático de mock-data em sincronia (ver createClient).
    const staticClient = initialClients.find((c) => c.id === clientId);
    if (staticClient) Object.assign(staticClient, patch);
  }, []);

  const markBillingReceived = useCallback((recordId: string, userId: string, paidAt?: string) => {
    setState((prev) => {
      const record = prev.billingRecords.find((r) => r.id === recordId);
      const client = record && prev.clients.find((c) => c.id === record.clientId);
      if (!record || !client) return prev;
      const now = new Date().toISOString();
      const updated: ClientBillingRecord = { ...record, paidAt: paidAt ?? now, updatedAt: now };
      updated.status = deriveBillingStatus(updated, client);
      return {
        ...prev,
        billingRecords: prev.billingRecords.map((r) => (r.id === recordId ? updated : r)),
      };
    });
  }, []);

  const generateReminder = useCallback((recordId: string, userId: string, message: string) => {
    setState((prev) => {
      const record = prev.billingRecords.find((r) => r.id === recordId);
      if (!record) return prev;
      const now = new Date().toISOString();
      const newLog: BillingReminderLog = {
        id: `bill-log-${Date.now()}`,
        billingRecordId: recordId,
        clientId: record.clientId,
        userId,
        message,
        channel: "manual",
        createdAt: now,
      };
      return {
        ...prev,
        billingRecords: prev.billingRecords.map((r) =>
          r.id === recordId ? { ...r, reminderGeneratedAt: now, reminderGeneratedBy: userId, updatedAt: now } : r
        ),
        billingReminderLogs: [...prev.billingReminderLogs, newLog],
      };
    });
  }, []);

  const createService = useCallback((input: NewServiceInput): Service => {
    const now = new Date().toISOString();
    const newService: Service = { id: `srv-${Date.now()}`, active: true, createdAt: now, updatedAt: now, ...input };
    setState((prev) => ({ ...prev, services: [...prev.services, newService] }));
    return newService;
  }, []);

  const updateService = useCallback((serviceId: string, patch: Partial<Service>) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === serviceId ? { ...s, ...patch, updatedAt: new Date().toISOString() } : s)),
    }));
  }, []);

  const toggleServiceActive = useCallback((serviceId: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === serviceId ? { ...s, active: !s.active, updatedAt: new Date().toISOString() } : s)),
    }));
  }, []);

  // Avança o funil comercial do cliente só enquanto ele ainda está em estágio
  // pré-venda — nunca pisa em cliente já ativo/em_risco/pausado/cancelado
  // (ex.: um contrato adicional vendido para quem já é cliente recorrente).
  const advancePresaleStatus = (clients: Client[], clientId: string, next: Client["commercialStatus"]): Client[] =>
    clients.map((c) => (c.id === clientId && PRESALE_COMMERCIAL_STATUSES.includes(c.commercialStatus) ? { ...c, commercialStatus: next } : c));

  const createQuote = useCallback((input: NewQuoteInput): ServiceQuote => {
    const now = new Date().toISOString();
    const calc = buildQuoteCalculation({
      items: input.items,
      complexity: input.complexity,
      urgency: input.urgency,
      desiredMargin: input.desiredMargin,
      discount: input.discount,
    });
    const newQuote: ServiceQuote = {
      id: `q-${Date.now()}`,
      clientId: input.clientId,
      items: input.items,
      complexity: input.complexity,
      urgency: input.urgency,
      desiredMargin: input.desiredMargin,
      discount: input.discount,
      status: "rascunho",
      createdBy: input.createdBy,
      createdAt: now,
      updatedAt: now,
      ...calc,
    };
    setState((prev) => ({ ...prev, quotes: [...prev.quotes, newQuote] }));
    return newQuote;
  }, []);

  const updateQuoteStatus = useCallback((quoteId: string, status: ServiceQuote["status"]) => {
    setState((prev) => {
      const quote = prev.quotes.find((q) => q.id === quoteId);
      if (!quote) return prev;
      const clients = status === "enviado" ? advancePresaleStatus(prev.clients, quote.clientId, "proposta_enviada") : prev.clients;
      return {
        ...prev,
        clients,
        quotes: prev.quotes.map((q) => (q.id === quoteId ? { ...q, status, updatedAt: new Date().toISOString() } : q)),
      };
    });
  }, []);

  const createContract = useCallback(
    (
      input: Pick<Contract, "clientId" | "templateId" | "monthlyValue" | "billingDay" | "startDate" | "createdBy"> &
        Partial<Pick<Contract, "quoteId">>
    ): Contract => {
      const now = new Date().toISOString();
      const newContract: Contract = { id: `ctr-${Date.now()}`, status: "gerado", createdAt: now, updatedAt: now, ...input };
      setState((prev) => ({
        ...prev,
        contracts: [...prev.contracts, newContract],
        contractActivityLogs: [
          ...prev.contractActivityLogs,
          { id: `${newContract.id}-log-${Date.now()}`, contractId: newContract.id, userId: input.createdBy, action: "criado", createdAt: now },
        ],
      }));
      return newContract;
    },
    []
  );

  const convertQuoteToContract = useCallback((quoteId: string, templateId: string, userId: string): Contract | null => {
    let created: Contract | null = null;
    setState((prev) => {
      const quote = prev.quotes.find((q) => q.id === quoteId);
      const client = quote && prev.clients.find((c) => c.id === quote.clientId);
      if (!quote || !client) return prev;
      const now = new Date().toISOString();
      const newContract: Contract = {
        id: `ctr-${Date.now()}`,
        clientId: quote.clientId,
        quoteId: quote.id,
        templateId,
        monthlyValue: quote.finalPrice,
        billingDay: client.billingDay,
        startDate: now.slice(0, 10),
        status: "gerado",
        createdBy: userId,
        createdAt: now,
        updatedAt: now,
      };
      created = newContract;
      return {
        ...prev,
        clients: advancePresaleStatus(prev.clients, quote.clientId, "contrato_gerado"),
        quotes: prev.quotes.map((q) => (q.id === quoteId ? { ...q, status: "convertido_em_contrato", contractId: newContract.id, updatedAt: now } : q)),
        contracts: [...prev.contracts, newContract],
        contractActivityLogs: [
          ...prev.contractActivityLogs,
          { id: `${newContract.id}-log-${Date.now()}`, contractId: newContract.id, userId, action: "criado", createdAt: now },
        ],
      };
    });
    return created;
  }, []);

  const addContractLog = (
    prev: DataState,
    contractId: string,
    userId: string,
    action: ContractActivityLog["action"]
  ): ContractActivityLog[] => [
    ...prev.contractActivityLogs,
    { id: `${contractId}-log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, contractId, userId, action, createdAt: new Date().toISOString() },
  ];

  const markContractPdfGenerated = useCallback((contractId: string, pdfUrl: string, userId: string) => {
    setState((prev) => ({
      ...prev,
      contracts: prev.contracts.map((c) => (c.id === contractId ? { ...c, pdfUrl, updatedAt: new Date().toISOString() } : c)),
      contractActivityLogs: addContractLog(prev, contractId, userId, "gerado_pdf"),
    }));
  }, []);

  const markContractSent = useCallback((contractId: string, userId: string) => {
    setState((prev) => {
      const contract = prev.contracts.find((c) => c.id === contractId);
      if (!contract) return prev;
      const now = new Date().toISOString();
      const status: ContractStatus = "aguardando_assinatura";
      return {
        ...prev,
        clients: advancePresaleStatus(prev.clients, contract.clientId, "aguardando_assinatura"),
        contracts: prev.contracts.map((c) => (c.id === contractId ? { ...c, status, sentAt: now, updatedAt: now } : c)),
        contractActivityLogs: addContractLog(prev, contractId, userId, "enviado"),
      };
    });
  }, []);

  const attachSignedContract = useCallback((contractId: string, fileUrl: string, userId: string) => {
    setState((prev) => ({
      ...prev,
      contracts: prev.contracts.map((c) => (c.id === contractId ? { ...c, signedFileUrl: fileUrl, updatedAt: new Date().toISOString() } : c)),
      contractActivityLogs: addContractLog(prev, contractId, userId, "assinatura_anexada"),
    }));
  }, []);

  const markContractSigned = useCallback((contractId: string, userId: string) => {
    setState((prev) => {
      const contract = prev.contracts.find((c) => c.id === contractId);
      if (!contract) return prev;
      const now = new Date().toISOString();
      return {
        ...prev,
        clients: advancePresaleStatus(prev.clients, contract.clientId, "ativo"),
        contracts: prev.contracts.map((c) => (c.id === contractId ? { ...c, status: "assinado", signedAt: now, updatedAt: now } : c)),
        contractActivityLogs: addContractLog(prev, contractId, userId, "marcado_assinado"),
      };
    });
  }, []);

  const addCashFlowEntry = useCallback((input: NewCashFlowEntryInput): CashFlowEntry => {
    const newEntry: CashFlowEntry = { id: `cf-${Date.now()}`, createdAt: new Date().toISOString(), ...input };
    setState((prev) => ({ ...prev, cashFlowEntries: [...prev.cashFlowEntries, newEntry] }));
    return newEntry;
  }, []);

  const markCashFlowRealized = useCallback((entryId: string) => {
    setState((prev) => ({
      ...prev,
      cashFlowEntries: prev.cashFlowEntries.map((e) => (e.id === entryId ? { ...e, status: "realizado" } : e)),
    }));
  }, []);

  const registerTeamPayment = useCallback((input: NewTeamPaymentInput): TeamPayment => {
    const now = new Date().toISOString();
    const newPayment: TeamPayment = { id: `pay-${Date.now()}`, createdAt: now, ...input };
    setState((prev) => ({
      ...prev,
      teamPayments: [...prev.teamPayments, newPayment],
      cashFlowEntries: [
        ...prev.cashFlowEntries,
        {
          id: `cf-${newPayment.id}`,
          type: "saida",
          category: "equipe",
          amount: input.amount,
          date: input.paymentDate,
          description: `Pagamento de equipe — ${input.referenceMonth}`,
          status: "realizado",
          createdBy: input.createdBy,
          createdAt: now,
        },
      ],
    }));
    return newPayment;
  }, []);

  const value = useMemo<DataContextValue>(
    () => ({
      ...state,
      projects: initialProjects,
      users: initialUsers,
      tags: initialTags,
      contractTemplates: initialContractTemplates,
      moveTaskStatus,
      updateTask,
      addComment,
      addAttachment,
      createTask,
      createClient,
      updateClient,
      markBillingReceived,
      generateReminder,
      createService,
      updateService,
      toggleServiceActive,
      createQuote,
      updateQuoteStatus,
      convertQuoteToContract,
      createContract,
      markContractPdfGenerated,
      markContractSent,
      attachSignedContract,
      markContractSigned,
      addCashFlowEntry,
      markCashFlowRealized,
      registerTeamPayment,
    }),
    [
      state,
      moveTaskStatus,
      updateTask,
      addComment,
      addAttachment,
      createTask,
      createClient,
      createService,
      updateService,
      toggleServiceActive,
      createQuote,
      updateQuoteStatus,
      convertQuoteToContract,
      createContract,
      markContractPdfGenerated,
      markContractSent,
      attachSignedContract,
      markContractSigned,
      addCashFlowEntry,
      markCashFlowRealized,
      registerTeamPayment,
      updateClient,
      markBillingReceived,
      generateReminder,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData deve ser usado dentro de DataProvider");
  return ctx;
}

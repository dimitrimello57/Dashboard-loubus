// Tipos espelhando o schema Prisma (ver prisma/schema.prisma).
// Esta camada de tipos é a fonte de verdade compartilhada entre os dados
// mockados e os futuros endpoints reais — trocar o mock por Prisma Client
// não deve exigir mudar estes tipos.

export type Role = "admin" | "gestor" | "designer" | "copywriter" | "financeiro";

export interface User {
  id: string;
  name: string;
  email: string;
  avatarColor: string; // usado para gerar avatar com iniciais
  role: Role;
  status: "ativo" | "inativo";
  pixKey?: string;
  bankName?: string;
  bankAgency?: string;
  bankAccount?: string;
  bankAccountType?: string;
  document?: string;
}

// Status comercial/contratual do cliente — cobre o funil inteiro, do lead ao
// churn. Substitui o antigo `ChurnStatus` (4 valores): ativo/pausado/
// cancelado/em_risco viraram os 4 últimos estágios deste funil, sem mudar de
// significado. Cobrança recorrente só considera clientes "ativo"/"em_risco"
// (ver lib/billing.ts).
export type ClientCommercialStatus =
  | "lead"
  | "em_negociacao"
  | "proposta_enviada"
  | "contrato_gerado"
  | "aguardando_assinatura"
  | "ativo"
  | "pausado"
  | "cancelado"
  | "em_risco";

export interface Client {
  id: string;
  name: string; // nome fantasia
  legalName: string;
  cnpj: string;
  segment: string;
  status: "ativo" | "inativo";
  commercialStatus: ClientCommercialStatus;
  decisionMaker: string;
  email: string;
  whatsapp: string;
  city: string;
  state: string;
  monthlyFee: number;
  billingDay: number;
  contractStartDate: string; // ISO
  contractEndDate: string; // ISO
  rateHistory: { date: string; oldFee: number; newFee: number }[];
  internalOwnerId: string; // responsável interno (User.id)
  driveUrl: string;
  contractUrl?: string;
  notes?: string;
  communicationGuidelines: string[];
  visualGuidelines: string[];
  deliveryFormats: string[];
  isPlaceholder?: boolean; // dados genéricos (spec não detalhou este cliente)
}

export type ProjectStatus = "ativo" | "concluido" | "pausado";

export interface Project {
  id: string;
  clientId: string;
  name: string; // campanha ou projeto
  description?: string;
  status: ProjectStatus;
  startDate: string;
  endDate?: string;
  createdBy: string;
}

export type TaskStatus =
  | "backlog"
  | "todo"
  | "em_producao"
  | "revisao_interna"
  | "aguardando_cliente"
  | "alteracao"
  | "concluido";

export type TaskPriority = "baixa" | "media" | "alta" | "urgente";

export type CocaTag = "captura" | "oferta" | "conversao" | "retencao";

export interface TaskBriefing {
  objective: string;
  outputFormats: string[];
  channels: string[];
  copyText: string;
  visualDirection: string[];
  references: string[]; // links
  criticalRequirements: string[];
}

export interface TaskAttachment {
  id: string;
  name: string;
  url: string;
  addedBy: string;
  createdAt: string;
}

export interface TaskComment {
  id: string;
  taskId: string;
  userId: string;
  message: string;
  createdAt: string;
}

export type ActivityAction =
  | "criada"
  | "status_alterado"
  | "responsavel_alterado"
  | "comentario"
  | "link_entrega_adicionado"
  | "revisao_solicitada"
  | "alteracao_solicitada"
  | "aprovada_internamente"
  | "concluida";

export interface TaskActivityLog {
  id: string;
  taskId: string;
  userId: string;
  action: ActivityAction;
  oldValue?: string;
  newValue?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  autoCode: string; // LOU-xxx
  clientId: string;
  projectId: string;
  parentTaskId?: string; // presente em subtarefas
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeIds: string[];
  startDate?: string;
  deadline?: string;
  tags: string[]; // ids de Tag
  cocaTag?: CocaTag;
  deliveryFormat?: string;
  deliveryLink?: string;
  briefing: TaskBriefing;
  checklist: { id: string; label: string; done: boolean }[];
  attachments?: TaskAttachment[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  statusChangedAt: string; // usado p/ "tempo no status atual"
}

export type TagCategory =
  | "tipo"
  | "formato"
  | "urgencia"
  | "canal"
  | "pilar"
  | "coca";

export interface Tag {
  id: string;
  label: string;
  category: TagCategory;
  color: string;
}

// Tipos de estado de visualização (não são entidades de domínio — não têm
// equivalente no Prisma, controlam só como a UI apresenta os dados).
export type GroupByOption =
  | "status"
  | "responsible"
  | "priority"
  | "client"
  | "campaign"
  | "tags"
  | "dueDate"
  | "taskType";

export type SortDirection = "asc" | "desc";

export type SubtaskDisplayMode = "collapsed" | "expanded" | "separate";

// Cobranças recorrentes (módulo Financeiro). `status` é sempre recalculado a
// partir de dueDate/paidAt/commercialStatus — ver lib/billing.ts::deriveBillingStatus.
// Nunca editado à mão diretamente.
export type BillingStatus =
  | "a_vencer"
  | "vence_hoje"
  | "pendente"
  | "recebido"
  | "em_atraso"
  | "pausado"
  | "cancelado";

export interface ClientBillingRecord {
  id: string;
  clientId: string;
  contractId: string; // só clientes com Contract assinado geram cobrança — ver lib/billing.ts
  referenceMonth: string; // "2026-07"
  amount: number;
  dueDate: string; // billingDay clampado nos dias do mês de referência
  billingDay: number;
  status: BillingStatus;
  paidAt?: string;
  reminderGeneratedAt?: string;
  reminderGeneratedBy?: string; // User.id
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BillingReminderLog {
  id: string;
  billingRecordId: string;
  clientId: string;
  userId: string;
  message: string;
  channel: string; // "manual" nesta fase — WhatsApp/E-mail reais ficam pra Fase 2
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Financeiro: catálogo de serviços, calculadora/orçamento, contratos, caixa e
// pagamentos da equipe. Fluxo: Service (catálogo) -> Calculadora monta um
// ServiceQuote a partir de Service[] -> quote aprovado vira Contract (com PDF)
// -> contrato assinado ativa Client.commercialStatus="ativo" e passa a gerar
// ClientBillingRecord (ver lib/billing.ts). custo/hora, ferramentas, IA e
// freelancer são "custos internos" — só admin enxerga (ver
// lib/permissions.ts::"view_internal_costs"), gestor vê só o preço final.

export type ServiceCategory = "design" | "copywriting" | "gestao" | "video" | "outro";

export interface Service {
  id: string;
  name: string;
  category: ServiceCategory;
  description?: string;
  estimatedHours: number;
  internalHourlyCost: number; // custo interno
  toolCost: number; // custo interno
  aiCost: number; // custo interno
  freelancerCost: number; // custo interno
  suggestedPrice: number; // preço de tabela sugerido (referência, não é o preço final do orçamento)
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ComplexityLevel = "baixa" | "media" | "alta";
export type UrgencyLevel = "normal" | "urgente" | "expresso";

export interface ServiceQuoteItem {
  serviceId: string;
  serviceName: string; // snapshot do nome no momento do orçamento
  quantity: number;
  unitBaseCost: number; // horas*custoHora + ferramentas + IA + freelancer, por unidade
}

export type QuoteStatus = "rascunho" | "enviado" | "aprovado" | "recusado" | "convertido_em_contrato";

export interface ServiceQuote {
  id: string;
  clientId: string;
  items: ServiceQuoteItem[];
  complexity: ComplexityLevel;
  urgency: UrgencyLevel;
  desiredMargin: number; // %
  discount: number; // %
  baseCost: number;
  costAfterComplexity: number;
  costAfterUrgency: number;
  costWithMargin: number;
  finalPrice: number; // após desconto — o "preço sugerido" que vira valor do contrato
  status: QuoteStatus;
  contractId?: string; // presente quando status = "convertido_em_contrato"
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContractTemplate {
  id: string;
  name: string;
  content: string; // texto com placeholders {{variavel}}, nunca cláusulas geradas por IA
  createdAt: string;
  updatedAt: string;
}

export type ContractStatus = "rascunho" | "gerado" | "enviado" | "aguardando_assinatura" | "assinado" | "cancelado";

export interface Contract {
  id: string;
  clientId: string;
  quoteId?: string;
  templateId: string;
  monthlyValue: number;
  billingDay: number;
  startDate: string;
  endDate?: string;
  status: ContractStatus;
  pdfUrl?: string; // gerado via @react-pdf/renderer
  signedFileUrl?: string; // anexado manualmente pelo usuário após assinatura externa
  sentAt?: string;
  signedAt?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type ContractActivityAction =
  | "criado"
  | "gerado_pdf"
  | "enviado"
  | "assinatura_anexada"
  | "marcado_assinado"
  | "cancelado";

export interface ContractActivityLog {
  id: string;
  contractId: string;
  userId: string;
  action: ContractActivityAction;
  createdAt: string;
}

export type CashFlowType = "entrada" | "saida";

export type CashFlowCategory =
  | "recorrente"
  | "servico_avulso"
  | "equipe"
  | "ferramentas"
  | "impostos"
  | "freelancer"
  | "outro";

export type CashFlowEntryStatus = "previsto" | "realizado";

export interface CashFlowEntry {
  id: string;
  type: CashFlowType;
  category: CashFlowCategory;
  clientId?: string;
  contractId?: string;
  amount: number;
  date: string;
  description?: string;
  status: CashFlowEntryStatus;
  createdBy: string;
  createdAt: string;
}

export interface TeamPayment {
  id: string;
  userId: string;
  amount: number;
  referenceMonth: string; // "2026-07"
  paymentDate: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
}

export interface PaymentReceipt {
  id: string;
  teamPaymentId: string;
  fileUrl: string;
  createdAt: string;
}

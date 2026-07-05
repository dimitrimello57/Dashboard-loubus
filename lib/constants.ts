import {
  ActivityAction,
  BillingStatus,
  CashFlowCategory,
  CashFlowEntryStatus,
  CashFlowType,
  ClientCommercialStatus,
  ComplexityLevel,
  ContractActivityAction,
  ContractStatus,
  GroupByOption,
  QuoteStatus,
  Role,
  ServiceCategory,
  SubtaskDisplayMode,
  TaskPriority,
  TaskStatus,
  UrgencyLevel,
} from "@/lib/types";

export const STATUS_ORDER: TaskStatus[] = [
  "backlog",
  "todo",
  "em_producao",
  "revisao_interna",
  "aguardando_cliente",
  "alteracao",
  "concluido",
];

export const STATUS_LABEL: Record<TaskStatus, string> = {
  backlog: "Backlog",
  todo: "To Do",
  em_producao: "Em Produção",
  revisao_interna: "Revisão Interna",
  aguardando_cliente: "Aguardando Cliente",
  alteracao: "Alteração",
  concluido: "Concluído",
};

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta",
  urgente: "Urgente",
};

export const PRIORITY_ORDER: TaskPriority[] = ["baixa", "media", "alta", "urgente"];

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Administrador",
  gestor: "Gestor / PMO",
  designer: "Designer",
  copywriter: "Copywriter",
  financeiro: "Financeiro",
};

export const ACTIVITY_LABEL: Record<ActivityAction, string> = {
  criada: "criou a tarefa",
  status_alterado: "alterou o status",
  responsavel_alterado: "alterou o responsável",
  comentario: "comentou",
  link_entrega_adicionado: "adicionou o link de entrega",
  revisao_solicitada: "solicitou revisão interna",
  alteracao_solicitada: "solicitou alteração",
  aprovada_internamente: "aprovou internamente",
  concluida: "marcou como concluída",
};

export const OUTPUT_FORMAT_OPTIONS = [
  "1080x1080",
  "1080x1350",
  "1080x1920",
  "16:9",
  "4:3",
  "3:4",
  "1:1",
  "PDF",
  "A4",
  "PNG transparente",
  "Apresentação",
  "Landing Page",
  "Site",
  "Outro",
];

export const CHANNEL_OPTIONS = [
  "Instagram Feed",
  "Instagram Stories",
  "WhatsApp",
  "TV interna",
  "LinkedIn",
  "Site",
  "Landing Page",
  "Newsletter",
  "Apresentação",
  "Material comercial",
  "Outro",
];

export const VISUAL_DIRECTION_OPTIONS = [
  "Premium",
  "Realista",
  "Institucional",
  "Minimalista",
  "Tech",
  "Médico",
  "Editorial",
  "Fotográfico",
  "Corporativo",
  "Sofisticado",
  "Sem cara de IA",
  "Fundo branco",
  "Fundo transparente",
  "Sem texto",
  "Com logo",
  "Sem logo",
];

export const QUICK_FILTERS = [
  "Minhas Tarefas",
  "Atrasadas",
  "Hoje",
  "Esta Semana",
  "Revisão Pendente",
  "Aguardando Cliente",
  "Sem Briefing Completo",
  "Sem Link de Entrega",
  "Alterações",
  "Concluídas",
] as const;

export type QuickFilter = (typeof QUICK_FILTERS)[number];

export type HomeViewMode = "cards" | "graficos" | "misto";

export const GROUP_BY_OPTIONS: { value: GroupByOption; label: string }[] = [
  { value: "status", label: "Status" },
  { value: "responsible", label: "Responsável" },
  { value: "priority", label: "Prioridade" },
  { value: "client", label: "Cliente" },
  { value: "campaign", label: "Campanha/Projeto" },
  { value: "tags", label: "Etiquetas" },
  { value: "dueDate", label: "Data de vencimento" },
  { value: "taskType", label: "Tipo de tarefa" },
];

export const SUBTASK_DISPLAY_OPTIONS: { value: SubtaskDisplayMode; label: string }[] = [
  { value: "collapsed", label: "Recolhidas" },
  { value: "expanded", label: "Expandidas" },
  { value: "separate", label: "Separar" },
];

export const BILLING_STATUS_LABEL: Record<BillingStatus, string> = {
  a_vencer: "A vencer",
  vence_hoje: "Vence hoje",
  pendente: "Pendente",
  recebido: "Recebido",
  em_atraso: "Em atraso",
  pausado: "Pausado",
  cancelado: "Cancelado",
};

export const BILLING_STATUS_VARIANT: Record<BillingStatus, "default" | "primary" | "success" | "warning" | "destructive" | "outline"> = {
  a_vencer: "warning",
  vence_hoje: "destructive",
  pendente: "outline",
  recebido: "success",
  em_atraso: "destructive",
  pausado: "default",
  cancelado: "outline",
};

export const DUE_DATE_BUCKET_ORDER = ["Atrasado", "Hoje", "Esta semana", "Este mês", "Mais tarde", "Sem prazo"] as const;

// Funil comercial do cliente (CRM). Fonte única de rótulo/cor — antes
// duplicado como CHURN_LABEL/CHURN_VARIANT em ClientsTable.tsx/
// ClientProfile.tsx/analytics.ts.
export const COMMERCIAL_STATUS_ORDER: ClientCommercialStatus[] = [
  "lead",
  "em_negociacao",
  "proposta_enviada",
  "contrato_gerado",
  "aguardando_assinatura",
  "ativo",
  "em_risco",
  "pausado",
  "cancelado",
];

export const COMMERCIAL_STATUS_LABEL: Record<ClientCommercialStatus, string> = {
  lead: "Lead",
  em_negociacao: "Em negociação",
  proposta_enviada: "Proposta enviada",
  contrato_gerado: "Contrato gerado",
  aguardando_assinatura: "Aguardando assinatura",
  ativo: "Ativo",
  pausado: "Pausado",
  cancelado: "Cancelado",
  em_risco: "Em risco",
};

export const COMMERCIAL_STATUS_VARIANT: Record<ClientCommercialStatus, "default" | "primary" | "success" | "warning" | "destructive" | "outline"> = {
  lead: "outline",
  em_negociacao: "outline",
  proposta_enviada: "primary",
  contrato_gerado: "primary",
  aguardando_assinatura: "warning",
  ativo: "success",
  pausado: "default",
  cancelado: "destructive",
  em_risco: "warning",
};

// Estágios "pré-venda" do funil — só nestes a app avança o status
// automaticamente ao enviar orçamento/gerar contrato/assinar (ver
// lib/store/data-context.tsx). Um cliente já ativo/em_risco/pausado/cancelado
// nunca tem o status pisado por um contrato adicional (ex.: um projeto avulso
// vendido para um cliente recorrente já existente).
export const PRESALE_COMMERCIAL_STATUSES: ClientCommercialStatus[] = [
  "lead",
  "em_negociacao",
  "proposta_enviada",
  "contrato_gerado",
  "aguardando_assinatura",
];

export const SERVICE_CATEGORY_LABEL: Record<ServiceCategory, string> = {
  design: "Design",
  copywriting: "Copywriting",
  gestao: "Gestão",
  video: "Vídeo",
  outro: "Outro",
};

export const COMPLEXITY_LABEL: Record<ComplexityLevel, string> = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta",
};

export const URGENCY_LABEL: Record<UrgencyLevel, string> = {
  normal: "Normal",
  urgente: "Urgente",
  expresso: "Expresso",
};

export const QUOTE_STATUS_ORDER: QuoteStatus[] = ["rascunho", "enviado", "aprovado", "recusado", "convertido_em_contrato"];

export const QUOTE_STATUS_LABEL: Record<QuoteStatus, string> = {
  rascunho: "Rascunho",
  enviado: "Enviado",
  aprovado: "Aprovado",
  recusado: "Recusado",
  convertido_em_contrato: "Convertido em contrato",
};

export const QUOTE_STATUS_VARIANT: Record<QuoteStatus, "default" | "primary" | "success" | "warning" | "destructive" | "outline"> = {
  rascunho: "outline",
  enviado: "primary",
  aprovado: "success",
  recusado: "destructive",
  convertido_em_contrato: "default",
};

export const CONTRACT_STATUS_ORDER: ContractStatus[] = ["rascunho", "gerado", "enviado", "aguardando_assinatura", "assinado", "cancelado"];

export const CONTRACT_STATUS_LABEL: Record<ContractStatus, string> = {
  rascunho: "Rascunho",
  gerado: "Gerado",
  enviado: "Enviado",
  aguardando_assinatura: "Aguardando assinatura",
  assinado: "Assinado",
  cancelado: "Cancelado",
};

export const CONTRACT_STATUS_VARIANT: Record<ContractStatus, "default" | "primary" | "success" | "warning" | "destructive" | "outline"> = {
  rascunho: "outline",
  gerado: "primary",
  enviado: "primary",
  aguardando_assinatura: "warning",
  assinado: "success",
  cancelado: "destructive",
};

export const CASH_FLOW_TYPE_LABEL: Record<CashFlowType, string> = {
  entrada: "Entrada",
  saida: "Saída",
};

export const CASH_FLOW_CATEGORY_LABEL: Record<CashFlowCategory, string> = {
  recorrente: "Recorrente",
  servico_avulso: "Serviço avulso",
  equipe: "Equipe",
  ferramentas: "Ferramentas",
  impostos: "Impostos",
  freelancer: "Freelancer",
  outro: "Outro",
};

export const CASH_FLOW_STATUS_LABEL: Record<CashFlowEntryStatus, string> = {
  previsto: "Previsto",
  realizado: "Realizado",
};

export const CONTRACT_ACTIVITY_LABEL: Record<ContractActivityAction, string> = {
  criado: "criou o contrato",
  gerado_pdf: "gerou o PDF",
  enviado: "marcou como enviado",
  assinatura_anexada: "anexou o arquivo assinado",
  marcado_assinado: "marcou como assinado",
  cancelado: "cancelou o contrato",
};

import { TaskActivityLog, TaskComment } from "@/lib/types";

export const comments: TaskComment[] = [
  {
    id: "cm-1",
    taskId: "t-101",
    userId: "u-thiago",
    message: "Pessoal, precisamos validar os números de arrecadação com fonte oficial antes de aprovar a copy.",
    createdAt: "2026-06-25T09:15:00-03:00",
  },
  {
    id: "cm-2",
    taskId: "t-101",
    userId: "u-juliana",
    message: "Validado com a Receita Federal. Copy já reflete o dado atualizado.",
    createdAt: "2026-06-27T11:00:00-03:00",
  },
  {
    id: "cm-3",
    taskId: "t-111",
    userId: "u-thiago",
    message: "Cliente pediu para trocar a foto principal — a atual não reflete bem a proposta de 'convidado'.",
    createdAt: "2026-07-03T11:05:00-03:00",
  },
  {
    id: "cm-4",
    taskId: "t-116",
    userId: "u-thiago",
    message: "Dra. Lorena pediu para suavizar o tom da chamada — está soando muito comercial.",
    createdAt: "2026-07-03T17:05:00-03:00",
  },
  {
    id: "cm-5",
    taskId: "t-107",
    userId: "u-juliana",
    message: "Enviado para revisão interna, link do documento anexado.",
    createdAt: "2026-07-03T15:30:00-03:00",
  },
];

export const activityLogs: TaskActivityLog[] = [
  {
    id: "log-1",
    taskId: "t-101",
    userId: "u-thiago",
    action: "criada",
    createdAt: "2026-06-24T14:00:00-03:00",
  },
  {
    id: "log-2",
    taskId: "t-101",
    userId: "u-marina",
    action: "status_alterado",
    oldValue: "todo",
    newValue: "em_producao",
    createdAt: "2026-06-27T09:00:00-03:00",
  },
  {
    id: "log-3",
    taskId: "t-107",
    userId: "u-juliana",
    action: "link_entrega_adicionado",
    newValue: "https://docs.google.com/document/d/nover-legenda-estrategia-patrimonial",
    createdAt: "2026-07-03T15:29:00-03:00",
  },
  {
    id: "log-4",
    taskId: "t-107",
    userId: "u-juliana",
    action: "revisao_solicitada",
    createdAt: "2026-07-03T15:30:00-03:00",
  },
  {
    id: "log-5",
    taskId: "t-111",
    userId: "u-thiago",
    action: "alteracao_solicitada",
    newValue: "Trocar foto principal do criativo",
    createdAt: "2026-07-03T11:06:00-03:00",
  },
  {
    id: "log-6",
    taskId: "t-116",
    userId: "u-thiago",
    action: "alteracao_solicitada",
    newValue: "Suavizar tom da chamada",
    createdAt: "2026-07-03T17:06:00-03:00",
  },
  {
    id: "log-7",
    taskId: "t-113",
    userId: "u-marina",
    action: "concluida",
    createdAt: "2026-06-12T09:00:00-03:00",
  },
];

export const commentsForTask = (taskId: string) =>
  comments.filter((c) => c.taskId === taskId).sort((a, b) => a.createdAt.localeCompare(b.createdAt));

export const logsForTask = (taskId: string) =>
  activityLogs.filter((l) => l.taskId === taskId).sort((a, b) => a.createdAt.localeCompare(b.createdAt));

import { differenceInCalendarDays, parseISO } from "date-fns";
import { GroupByOption, SortDirection, SubtaskDisplayMode, Task, TaskPriority, TaskStatus, User } from "@/lib/types";
import { DUE_DATE_BUCKET_ORDER, PRIORITY_LABEL, PRIORITY_ORDER, QuickFilter, STATUS_LABEL, STATUS_ORDER } from "@/lib/constants";
import { dueDateBucket, isOverdue, isValidDeliveryLink } from "@/lib/utils";
import { isBriefingComplete } from "@/lib/business-rules";
import { clientById } from "@/lib/mock-data/clients";
import { projectById } from "@/lib/mock-data/projects";
import { userById } from "@/lib/mock-data/users";
import { tagById } from "@/lib/mock-data/tags";

export function applyQuickFilter(tasks: Task[], filter: QuickFilter | null, currentUser: User | null): Task[] {
  if (!filter) return tasks;

  switch (filter) {
    case "Minhas Tarefas":
      return tasks.filter((t) => currentUser && t.assigneeIds.includes(currentUser.id));
    case "Atrasadas":
      return tasks.filter((t) => isOverdue(t.deadline) && t.status !== "concluido");
    case "Hoje":
      return tasks.filter((t) => t.deadline && differenceInCalendarDays(parseISO(t.deadline), new Date()) === 0);
    case "Esta Semana":
      return tasks.filter((t) => {
        if (!t.deadline) return false;
        const diff = differenceInCalendarDays(parseISO(t.deadline), new Date());
        return diff >= 0 && diff <= 7;
      });
    case "Revisão Pendente":
      return tasks.filter((t) => t.status === "revisao_interna");
    case "Aguardando Cliente":
      return tasks.filter((t) => t.status === "aguardando_cliente");
    case "Sem Briefing Completo":
      return tasks.filter((t) => !isBriefingComplete(t));
    case "Sem Link de Entrega":
      return tasks.filter((t) => !isValidDeliveryLink(t.deliveryLink) && t.status !== "concluido");
    case "Alterações":
      return tasks.filter((t) => t.status === "alteracao");
    case "Concluídas":
      return tasks.filter((t) => t.status === "concluido");
    default:
      return tasks;
  }
}

export const SORT_OPTIONS = [
  { value: "prazo", label: "Prazo" },
  { value: "prioridade", label: "Prioridade" },
  { value: "status", label: "Status" },
  { value: "cliente", label: "Cliente" },
  { value: "titulo", label: "Título (A-Z)" },
  { value: "atualizacao", label: "Última atualização" },
] as const;

export type SortField = (typeof SORT_OPTIONS)[number]["value"];

function timeOrNull(iso?: string) {
  return iso ? parseISO(iso).getTime() : null;
}

/** Compara valores tratando ausência de dado (sem prazo, sem cliente...) como "vai para o final". */
function compareNullable(a: number | string | null, b: number | string | null): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  if (typeof a === "string" && typeof b === "string") return a.localeCompare(b);
  return (a as number) - (b as number);
}

export function sortTasks(tasks: Task[], sortBy: SortField, direction: SortDirection): Task[] {
  const sorted = [...tasks].sort((a, b) => {
    switch (sortBy) {
      case "prazo":
        return compareNullable(timeOrNull(a.deadline), timeOrNull(b.deadline));
      case "prioridade":
        return PRIORITY_ORDER.indexOf(a.priority) - PRIORITY_ORDER.indexOf(b.priority);
      case "status":
        return STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
      case "cliente":
        return compareNullable(clientById(a.clientId)?.name ?? null, clientById(b.clientId)?.name ?? null);
      case "titulo":
        return a.title.localeCompare(b.title);
      case "atualizacao":
        return compareNullable(timeOrNull(a.updatedAt), timeOrNull(b.updatedAt));
      default:
        return 0;
    }
  });
  return direction === "desc" ? sorted.reverse() : sorted;
}

// ---------------------------------------------------------------------------
// Agrupamento da List View (estilo ClickUp) — ver docs/ARCHITECTURE.md.
// ---------------------------------------------------------------------------

export interface TaskRowData {
  task: Task;
  isSubtask: boolean;
  parentLabel?: string; // "LOU-101 · Título" — só preenchido no modo "separate"
  children?: Task[]; // só nos modos "collapsed"/"expanded", quando a mãe tem subtarefas
}

export interface TaskGroupData {
  key: string;
  label: string;
  rows: TaskRowData[];
}

const NONE_BUCKET_KEY = "__none";

interface BucketAssignment {
  key: string;
  label: string;
}

function bucketsForTask(task: Task, groupBy: GroupByOption): BucketAssignment[] {
  switch (groupBy) {
    case "status":
      return [{ key: task.status, label: STATUS_LABEL[task.status] }];
    case "priority":
      return [{ key: task.priority, label: PRIORITY_LABEL[task.priority] }];
    case "client": {
      const client = clientById(task.clientId);
      return [{ key: task.clientId, label: client?.name ?? "Sem cliente" }];
    }
    case "campaign": {
      const project = projectById(task.projectId);
      return [{ key: task.projectId, label: project?.name ?? "Sem campanha" }];
    }
    case "responsible":
      if (task.assigneeIds.length === 0) return [{ key: NONE_BUCKET_KEY, label: "Sem responsável" }];
      return task.assigneeIds.map((id) => ({ key: id, label: userById(id)?.name ?? "Desconhecido" }));
    case "tags":
      if (task.tags.length === 0) return [{ key: NONE_BUCKET_KEY, label: "Sem tags" }];
      return task.tags.map((id) => ({ key: id, label: tagById(id)?.label ?? "Tag" }));
    case "taskType": {
      const typeTagIds = task.tags.filter((id) => tagById(id)?.category === "tipo");
      if (typeTagIds.length === 0) return [{ key: NONE_BUCKET_KEY, label: "Sem tipo definido" }];
      return typeTagIds.map((id) => ({ key: id, label: tagById(id)!.label }));
    }
    case "dueDate": {
      const bucket = dueDateBucket(task.deadline);
      return [{ key: bucket, label: bucket }];
    }
    default:
      return [{ key: NONE_BUCKET_KEY, label: "Outros" }];
  }
}

function compareGroups(groupBy: GroupByOption, a: TaskGroupData, b: TaskGroupData): number {
  if (groupBy === "status") {
    return STATUS_ORDER.indexOf(a.key as TaskStatus) - STATUS_ORDER.indexOf(b.key as TaskStatus);
  }
  if (groupBy === "priority") {
    return PRIORITY_ORDER.indexOf(a.key as TaskPriority) - PRIORITY_ORDER.indexOf(b.key as TaskPriority);
  }
  if (groupBy === "dueDate") {
    return (
      DUE_DATE_BUCKET_ORDER.indexOf(a.label as (typeof DUE_DATE_BUCKET_ORDER)[number]) -
      DUE_DATE_BUCKET_ORDER.indexOf(b.label as (typeof DUE_DATE_BUCKET_ORDER)[number])
    );
  }
  // Demais dimensões: alfabética, com o bucket "Sem X" sempre por último.
  const aNone = a.key === NONE_BUCKET_KEY;
  const bNone = b.key === NONE_BUCKET_KEY;
  if (aNone || bNone) return aNone && bNone ? 0 : aNone ? 1 : -1;
  return a.label.localeCompare(b.label);
}

function sortRows(rows: TaskRowData[], direction: SortDirection): TaskRowData[] {
  const sorted = [...rows].sort((a, b) => compareNullable(timeOrNull(a.task.deadline), timeOrNull(b.task.deadline)));
  return direction === "desc" ? sorted.reverse() : sorted;
}

/**
 * Agrupa tarefas para a List View, seguindo o modo de exibição de subtarefas:
 * - collapsed/expanded: só tarefas-mãe entram no agrupamento (usando os
 *   próprios campos da mãe); as filhas ficam em `children`, aninhadas.
 * - separate: mães e subtarefas viram linhas independentes, cada uma
 *   agrupada pelos seus próprios campos.
 * Uma tarefa com múltiplos responsáveis/tags aparece replicada em cada
 * grupo correspondente (mesmo comportamento do ClickUp).
 */
export function groupTasks(
  tasks: Task[],
  groupBy: GroupByOption,
  direction: SortDirection,
  subtaskMode: SubtaskDisplayMode
): TaskGroupData[] {
  const buckets = new Map<string, { label: string; rows: TaskRowData[] }>();

  function pushRow(bucket: BucketAssignment, row: TaskRowData) {
    const existing = buckets.get(bucket.key);
    if (existing) existing.rows.push(row);
    else buckets.set(bucket.key, { label: bucket.label, rows: [row] });
  }

  if (subtaskMode === "separate") {
    tasks.forEach((task) => {
      const isSubtask = Boolean(task.parentTaskId);
      const parent = isSubtask ? tasks.find((t) => t.id === task.parentTaskId) : undefined;
      const row: TaskRowData = {
        task,
        isSubtask,
        parentLabel: parent ? `${parent.autoCode} · ${parent.title}` : undefined,
      };
      bucketsForTask(task, groupBy).forEach((b) => pushRow(b, row));
    });
  } else {
    const childrenByParent = new Map<string, Task[]>();
    tasks.forEach((t) => {
      if (!t.parentTaskId) return;
      const arr = childrenByParent.get(t.parentTaskId) ?? [];
      arr.push(t);
      childrenByParent.set(t.parentTaskId, arr);
    });

    // Nota: se um filtro rápido/busca elimina a tarefa-mãe, suas subtarefas
    // somem junto nos modos collapsed/expanded (a mãe não existe nesta lista
    // filtrada para servir de "contexto"). Use o modo "Separar" para ver
    // subtarefas cuja mãe não passa no filtro atual.
    const parents = tasks.filter((t) => !t.parentTaskId);
    parents.forEach((task) => {
      const row: TaskRowData = { task, isSubtask: false, children: childrenByParent.get(task.id) };
      bucketsForTask(task, groupBy).forEach((b) => pushRow(b, row));
    });
  }

  const groups: TaskGroupData[] = Array.from(buckets.entries()).map(([key, { label, rows }]) => ({
    key,
    label,
    rows: sortRows(rows, direction),
  }));

  groups.sort((a, b) => compareGroups(groupBy, a, b));
  if (direction === "desc") groups.reverse();

  return groups;
}

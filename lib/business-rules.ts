import { Task, TaskStatus } from "@/lib/types";
import { isValidDeliveryLink } from "@/lib/utils";
import { STATUS_LABEL } from "@/lib/constants";

export interface RuleCheck {
  allowed: boolean;
  message?: string;
}

/**
 * Valida se uma tarefa pode transicionar de status, aplicando as regras de
 * negócio da operação Loubus (ver docs/ARCHITECTURE.md).
 */
export function canTransitionStatus(task: Task, nextStatus: TaskStatus): RuleCheck {
  if (nextStatus === "revisao_interna" && !isValidDeliveryLink(task.deliveryLink)) {
    return {
      allowed: false,
      message: "Antes de enviar para revisão, adicione o link da entrega.",
    };
  }

  if (nextStatus === "em_producao" && task.assigneeIds.length === 0) {
    return {
      allowed: false,
      message: "Adicione ao menos um responsável antes de mover para Em Produção.",
    };
  }

  if (task.status === "backlog" && nextStatus !== "backlog" && !task.deadline) {
    return {
      allowed: false,
      message: "Defina um prazo antes de tirar a tarefa do Backlog.",
    };
  }

  return { allowed: true };
}

export function isBriefingComplete(task: Task): boolean {
  const b = task.briefing;
  return Boolean(b.objective && b.outputFormats.length > 0 && b.channels.length > 0);
}

export function missingBriefingReasons(task: Task): string[] {
  const reasons: string[] = [];
  const b = task.briefing;
  if (!b.objective) reasons.push("Sem objetivo definido");
  if (b.outputFormats.length === 0) reasons.push("Sem formato de saída");
  if (b.channels.length === 0) reasons.push("Sem canal definido");
  if (!task.deliveryLink) reasons.push("Sem link de entrega");
  if (task.assigneeIds.length === 0) reasons.push("Sem responsável");
  if (!task.deadline) reasons.push("Sem prazo");
  return reasons;
}

export function statusLabel(status: TaskStatus) {
  return STATUS_LABEL[status];
}

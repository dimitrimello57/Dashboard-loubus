import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { differenceInCalendarDays, format, formatDistanceToNow, isPast, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { tasks } from "@/lib/mock-data/tasks";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(iso?: string) {
  if (!iso) return "—";
  return format(parseISO(iso), "dd/MM/yyyy", { locale: ptBR });
}

export function formatDateTime(iso?: string) {
  if (!iso) return "—";
  return format(parseISO(iso), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
}

export function timeAgo(iso?: string) {
  if (!iso) return "—";
  return formatDistanceToNow(parseISO(iso), { locale: ptBR, addSuffix: true });
}

export function isOverdue(deadline?: string) {
  if (!deadline) return false;
  return isPast(parseISO(deadline));
}

export function daysUntil(deadline?: string) {
  if (!deadline) return null;
  return differenceInCalendarDays(parseISO(deadline), new Date());
}

/** Bucket relativo de prazo (Atrasado/Hoje/Esta semana/Este mês/Mais tarde/Sem prazo), usado para agrupar a List View por data de vencimento. */
export function dueDateBucket(deadline?: string): string {
  if (!deadline) return "Sem prazo";
  const days = daysUntil(deadline);
  if (days === null) return "Sem prazo";
  if (days < 0) return "Atrasado";
  if (days === 0) return "Hoje";
  if (days <= 7) return "Esta semana";
  if (days <= 30) return "Este mês";
  return "Mais tarde";
}

export function isValidDeliveryLink(link?: string): boolean {
  if (!link) return false;
  try {
    const url = new URL(link);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

let taskCounter = Math.max(
  100,
  ...tasks.map((t) => Number(t.autoCode.replace("LOU-", "")) || 0)
);
export function nextTaskCode() {
  taskCounter += 1;
  return `LOU-${taskCounter}`;
}

import { Role } from "@/lib/types";

export type Action =
  | "view_all"
  | "manage_clients"
  | "manage_tasks"
  | "manage_users"
  | "view_financeiro_geral"
  | "view_own_payments"
  | "move_to_revisao"
  | "approve_internally"
  | "manage_commercial"
  | "view_internal_costs";

const ROLE_PERMISSIONS: Record<Role, Action[]> = {
  admin: [
    "view_all",
    "manage_clients",
    "manage_tasks",
    "manage_users",
    "view_financeiro_geral",
    "view_own_payments",
    "move_to_revisao",
    "approve_internally",
    "manage_commercial",
    "view_internal_costs",
  ],
  gestor: ["manage_tasks", "move_to_revisao", "approve_internally", "view_own_payments", "manage_commercial"],
  designer: ["move_to_revisao", "view_own_payments"],
  copywriter: ["view_own_payments"],
  financeiro: ["view_financeiro_geral", "view_own_payments", "manage_commercial"],
};

export function can(role: Role, action: Action): boolean {
  return ROLE_PERMISSIONS[role]?.includes(action) ?? false;
}

export function canAccessCrm(role: Role): boolean {
  return role === "admin" || role === "gestor";
}

export function canManageClient(role: Role): boolean {
  return role === "admin";
}

// Serviços/Calculadora/Orçamentos/Contratos/Cobranças/Caixa/Pagamentos da
// Equipe/Visão Geral — designer e copywriter não têm nenhuma relação com o
// módulo comercial/financeiro (só a Home mostra o que já é deles).
export function canAccessFinanceiro(role: Role): boolean {
  return role === "admin" || role === "gestor" || role === "financeiro";
}

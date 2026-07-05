import {
  LayoutGrid,
  KanbanSquare,
  Users,
  Wallet,
  CalendarDays,
  FolderGit2,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/home", icon: LayoutGrid },
  { label: "Projetos e Demandas", href: "/projetos", icon: KanbanSquare },
  { label: "CRM de Clientes", href: "/crm", icon: Users },
  { label: "Financeiro", href: "/financeiro", icon: Wallet },
  { label: "Agenda", href: "/agenda", icon: CalendarDays },
  { label: "Arquivos e Repositórios", href: "/arquivos", icon: FolderGit2 },
  { label: "Relatórios", href: "/relatorios", icon: BarChart3 },
  { label: "Configurações", href: "/configuracoes", icon: Settings },
];

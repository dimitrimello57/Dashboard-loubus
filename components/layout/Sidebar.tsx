"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronDown, Moon, Sun, LogOut } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";
import { useAuth } from "@/lib/store/auth-context";
import { useData } from "@/lib/store/data-context";
import { UserAvatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ROLE_LABEL } from "@/lib/constants";
import { canAccessCrm, canAccessFinanceiro } from "@/lib/permissions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, logout } = useAuth();
  const { clients } = useData();
  const { theme, setTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [clientsOpen, setClientsOpen] = useState(true);

  const activeClients = useMemo(
    () => clients.filter((c) => c.commercialStatus === "ativo" || c.commercialStatus === "em_risco"),
    [clients]
  );

  if (!currentUser) return null;

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (item.href === "/crm") return canAccessCrm(currentUser.role);
    if (item.href === "/financeiro") return canAccessFinanceiro(currentUser.role);
    return true;
  });

  return (
    <aside
      className={cn(
        "flex h-screen shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex h-14 items-center gap-2 border-b border-border px-4">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
          L
        </div>
        {!collapsed && <span className="text-sm font-semibold tracking-tight">Loubus</span>}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="ml-auto rounded-sm p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin px-2 py-3">
        <ul className="flex flex-col gap-0.5">
          {visibleNavItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>

        {!collapsed && canAccessCrm(currentUser.role) && (
          <div className="mt-5">
            <button
              onClick={() => setClientsOpen((o) => !o)}
              className="flex w-full items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:text-foreground"
            >
              <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", !clientsOpen && "-rotate-90")} />
              Clientes ativos
            </button>
            {clientsOpen && (
              <ul className="mt-0.5 flex flex-col gap-0.5">
                {activeClients.map((client) => (
                  <li key={client.id}>
                    <button
                      onClick={() => router.push(`/projetos?client=${client.id}`)}
                      className="flex w-full items-center gap-2 truncate rounded-md px-2.5 py-1.5 pl-7 text-left text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor: client.commercialStatus === "em_risco" ? "hsl(var(--warning))" : "hsl(var(--success))",
                        }}
                      />
                      <span className="truncate">{client.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </nav>

      <div className="border-t border-border p-2">
        <div className="flex items-center gap-2 px-1 py-1">
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Alternar tema"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {!collapsed && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex flex-1 items-center gap-2 truncate rounded-md px-1.5 py-1 text-left hover:bg-muted">
                  <UserAvatar name={currentUser.name} color={currentUser.avatarColor} className="h-7 w-7" />
                  <span className="flex flex-1 flex-col truncate leading-tight">
                    <span className="truncate text-xs font-medium">{currentUser.name}</span>
                    <span className="truncate text-[11px] text-muted-foreground">
                      {ROLE_LABEL[currentUser.role]}
                    </span>
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" side="top">
                <DropdownMenuItem onSelect={() => router.push("/configuracoes")}>Configurações</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => {
                    logout();
                    router.replace("/login");
                  }}
                  className="text-destructive focus:bg-destructive/10"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </aside>
  );
}

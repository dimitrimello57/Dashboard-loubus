"use client";

import { Bell } from "lucide-react";
import { CommandMenu } from "./CommandMenu";
import { Breadcrumbs, BreadcrumbItem } from "./Breadcrumbs";
import { NewTaskModal } from "@/components/tasks/NewTaskModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useData } from "@/lib/store/data-context";
import { userById } from "@/lib/mock-data/users";
import { taskById } from "@/lib/mock-data/tasks";
import { ACTIVITY_LABEL } from "@/lib/constants";
import { timeAgo } from "@/lib/utils";
import { useRouter } from "next/navigation";

export function Topbar({ breadcrumbs }: { breadcrumbs: BreadcrumbItem[] }) {
  const { logs } = useData();
  const router = useRouter();
  const recentLogs = [...logs].reverse().slice(0, 6);

  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-border bg-background px-4">
      <div className="min-w-0 flex-1">
        <Breadcrumbs items={breadcrumbs} />
      </div>

      <div className="hidden md:block">
        <CommandMenu />
      </div>

      <NewTaskModal />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="relative flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
            <Bell className="h-4 w-4" />
            {recentLogs.length > 0 && (
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-destructive" />
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuLabel>Notificações recentes</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {recentLogs.length === 0 && (
            <div className="px-2 py-4 text-center text-xs text-muted-foreground">Nenhuma atividade recente.</div>
          )}
          {recentLogs.map((l) => {
            const user = userById(l.userId);
            const task = taskById(l.taskId);
            return (
              <DropdownMenuItem
                key={l.id}
                className="flex flex-col items-start gap-0.5"
                onSelect={() => router.push(`/projetos?task=${l.taskId}`)}
              >
                <span className="text-xs">
                  <span className="font-medium">{user?.name}</span> {ACTIVITY_LABEL[l.action]}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {task?.autoCode} · {task?.title}
                </span>
                <span className="text-[11px] text-muted-foreground">{timeAgo(l.createdAt)}</span>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}

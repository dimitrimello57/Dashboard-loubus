"use client";

import { useEffect, useMemo, useState } from "react";
import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { Search, FileText, Users as UsersIcon } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useData } from "@/lib/store/data-context";
import { clientById } from "@/lib/mock-data/clients";
import { projectById } from "@/lib/mock-data/projects";
import { userById } from "@/lib/mock-data/users";
import { STATUS_LABEL } from "@/lib/constants";
import { useAuth } from "@/lib/store/auth-context";
import { canAccessCrm } from "@/lib/permissions";

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { tasks, clients } = useData();
  const { currentUser } = useAuth();
  const showClients = Boolean(currentUser && canAccessCrm(currentUser.role));

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const goToTask = (taskId: string) => {
    setOpen(false);
    router.push(`/projetos?task=${taskId}`);
  };

  const goToClient = (clientId: string) => {
    setOpen(false);
    router.push(`/crm/${clientId}`);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex h-9 w-full max-w-xs items-center gap-2 rounded-md border border-input bg-background px-3 text-sm text-muted-foreground shadow-sm hover:bg-muted"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="flex-1 text-left">Buscar tarefas, clientes...</span>
        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium">Ctrl K</kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl overflow-hidden p-0">
          <Command
            className="flex flex-col"
            filter={(value, search) => {
              return value.toLowerCase().includes(search.toLowerCase()) ? 1 : 0;
            }}
          >
            <div className="flex items-center gap-2 border-b border-border px-3">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Command.Input
                autoFocus
                placeholder="Buscar por nome, ID (LOU-xxx), cliente, campanha ou responsável..."
                className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
            <Command.List className="max-h-80 overflow-y-auto scrollbar-thin p-2">
              <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
                Nenhum resultado encontrado.
              </Command.Empty>

              <Command.Group heading="Tarefas" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-muted-foreground">
                {tasks.map((task) => {
                  const client = clientById(task.clientId);
                  const project = projectById(task.projectId);
                  const assignees = task.assigneeIds.map((id) => userById(id)?.name).filter(Boolean).join(", ");
                  const searchValue = `${task.autoCode} ${task.title} ${client?.name ?? ""} ${project?.name ?? ""} ${assignees}`;
                  return (
                    <Command.Item
                      key={task.id}
                      value={searchValue}
                      onSelect={() => goToTask(task.id)}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm data-[selected=true]:bg-muted"
                    >
                      <FileText className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      <span className="shrink-0 font-mono text-xs text-muted-foreground">{task.autoCode}</span>
                      <span className="truncate">{task.title}</span>
                      <span className="ml-auto shrink-0 truncate text-xs text-muted-foreground">
                        {client?.name} · {STATUS_LABEL[task.status]}
                      </span>
                    </Command.Item>
                  );
                })}
              </Command.Group>

              {showClients && (
                <Command.Group heading="Clientes" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-muted-foreground">
                  {clients.map((client) => (
                    <Command.Item
                      key={client.id}
                      value={`${client.name} ${client.segment}`}
                      onSelect={() => goToClient(client.id)}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm data-[selected=true]:bg-muted"
                    >
                      <UsersIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      <span className="truncate">{client.name}</span>
                      <span className="ml-auto shrink-0 truncate text-xs text-muted-foreground">{client.segment}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}
            </Command.List>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}

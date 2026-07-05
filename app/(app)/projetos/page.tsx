"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { KanbanSquare, List, CalendarDays, User as UserIcon } from "lucide-react";
import { Topbar } from "@/components/layout/Topbar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { KanbanBoard } from "@/components/tasks/KanbanBoard";
import { GroupedTaskListView } from "@/components/tasks/GroupedTaskListView";
import { TaskCalendarView } from "@/components/tasks/TaskCalendarView";
import { MyWeekView } from "@/components/tasks/MyWeekView";
import { TaskSlideOver } from "@/components/tasks/TaskSlideOver";
import { QuickFilters } from "@/components/tasks/QuickFilters";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { clientById } from "@/lib/mock-data/clients";
import { QuickFilter } from "@/lib/constants";
import { applyQuickFilter } from "@/lib/task-filters";
import { X } from "lucide-react";

function ProjetosContent() {
  const { tasks } = useData();
  const { currentUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [quickFilter, setQuickFilter] = useState<QuickFilter | null>(null);

  const clientFilter = searchParams.get("client");
  const openTaskId = searchParams.get("task");
  const client = clientFilter ? clientById(clientFilter) : null;

  const filteredTasks = useMemo(() => {
    let result = tasks;
    if (clientFilter) result = result.filter((t) => t.clientId === clientFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) => t.title.toLowerCase().includes(q) || t.autoCode.toLowerCase().includes(q)
      );
    }
    result = applyQuickFilter(result, quickFilter, currentUser);
    return result;
  }, [tasks, clientFilter, search, quickFilter, currentUser]);

  const openTask = (id: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("task", id);
    router.push(`/projetos?${params.toString()}`);
  };

  const closeTask = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("task");
    router.push(`/projetos?${params.toString()}`);
  };

  const clearClientFilter = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("client");
    router.push(`/projetos?${params.toString()}`);
  };

  const breadcrumbs = client
    ? [{ label: "Projetos Ativos", onClick: clearClientFilter }, { label: client.name }]
    : [{ label: "Projetos Ativos" }];

  return (
    <>
      <Topbar breadcrumbs={breadcrumbs} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar por título ou ID..."
              className="max-w-xs"
            />
            {client && (
              <Badge variant="primary" className="gap-1">
                {client.name}
                <button onClick={clearClientFilter}>
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
          </div>
          <QuickFilters active={quickFilter} onChange={setQuickFilter} />
        </div>

        <Tabs defaultValue="kanban" className="flex flex-1 flex-col overflow-hidden">
          <div className="border-b border-border px-4">
            <TabsList>
              <TabsTrigger value="kanban" className="flex items-center gap-1.5">
                <KanbanSquare className="h-3.5 w-3.5" /> Kanban
              </TabsTrigger>
              <TabsTrigger value="lista" className="flex items-center gap-1.5">
                <List className="h-3.5 w-3.5" /> Lista
              </TabsTrigger>
              <TabsTrigger value="calendario" className="flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" /> Calendário
              </TabsTrigger>
              <TabsTrigger value="semana" className="flex items-center gap-1.5">
                <UserIcon className="h-3.5 w-3.5" /> Minha Semana
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="kanban" className="flex flex-1 overflow-hidden">
            <KanbanBoard tasks={filteredTasks} onOpen={openTask} />
          </TabsContent>
          <TabsContent value="lista" className="flex flex-1 overflow-hidden">
            <GroupedTaskListView tasks={filteredTasks} onOpen={openTask} />
          </TabsContent>
          <TabsContent value="calendario" className="flex flex-1 overflow-hidden">
            <TaskCalendarView tasks={filteredTasks} onOpen={openTask} />
          </TabsContent>
          <TabsContent value="semana" className="flex flex-1 overflow-hidden">
            <MyWeekView
              tasks={filteredTasks.filter((t) => currentUser && t.assigneeIds.includes(currentUser.id))}
              onOpen={openTask}
            />
          </TabsContent>
        </Tabs>
      </div>

      <TaskSlideOver taskId={openTaskId} onClose={closeTask} />
    </>
  );
}

export default function ProjetosPage() {
  return (
    <Suspense fallback={null}>
      <ProjetosContent />
    </Suspense>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { Task } from "@/lib/types";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { groupTasks } from "@/lib/task-filters";
import { ViewControls, ListViewSettings } from "./ViewControls";
import { TaskGroup } from "./TaskGroup";

const SETTINGS_KEY = "loubus.listViewSettings";

const DEFAULT_SETTINGS: ListViewSettings = {
  groupBy: "status",
  sortDirection: "asc",
  subtaskDisplayMode: "collapsed",
};

export function GroupedTaskListView({ tasks, onOpen }: { tasks: Task[]; onOpen: (id: string) => void }) {
  const [settings, setSettings] = useState<ListViewSettings>(DEFAULT_SETTINGS);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

  useEffect(() => {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as Partial<ListViewSettings>;
      setSettings((prev) => ({ ...prev, ...parsed }));
    } catch {
      // localStorage corrompido ou de uma versão antiga — ignora e mantém o padrão.
    }
  }, []);

  const updateSettings = (patch: Partial<ListViewSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const groups = useMemo(
    () => groupTasks(tasks, settings.groupBy, settings.sortDirection, settings.subtaskDisplayMode),
    [tasks, settings.groupBy, settings.sortDirection, settings.subtaskDisplayMode]
  );

  const toggleGroup = (key: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <ViewControls settings={settings} onChange={updateSettings} />
      <div className="flex-1 overflow-auto scrollbar-thin">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Responsável</TableHead>
              <TableHead>Prazo</TableHead>
              <TableHead>Prioridade</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Campanha</TableHead>
              <TableHead>Tags</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {groups.map((group) => (
              <TaskGroup
                key={group.key}
                group={group}
                collapsed={collapsedGroups.has(group.key)}
                onToggleCollapse={() => toggleGroup(group.key)}
                subtaskMode={settings.subtaskDisplayMode}
                onOpen={onOpen}
              />
            ))}
            {groups.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-sm text-muted-foreground">
                  Nenhuma tarefa encontrada para os filtros atuais.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

"use client";

import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { TableRow, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { TaskGroupData } from "@/lib/task-filters";
import { SubtaskDisplayMode } from "@/lib/types";
import { TaskRow } from "./TaskListView";

const COLUMN_COUNT = 8;

export function TaskGroup({
  group,
  collapsed,
  onToggleCollapse,
  subtaskMode,
  onOpen,
}: {
  group: TaskGroupData;
  collapsed: boolean;
  onToggleCollapse: () => void;
  subtaskMode: SubtaskDisplayMode;
  onOpen: (id: string) => void;
}) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const toggleRow = (taskId: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  };

  return (
    <>
      <TableRow className="bg-muted/40 hover:bg-muted/40">
        <TableCell colSpan={COLUMN_COUNT} className="py-2">
          <button onClick={onToggleCollapse} className="flex w-full items-center gap-2 text-left">
            {collapsed ? (
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            )}
            <span className="text-sm font-semibold">{group.label}</span>
            <Badge variant="outline">{group.rows.length}</Badge>
          </button>
        </TableCell>
      </TableRow>

      {!collapsed &&
        group.rows.map(({ task, children, parentLabel }) => {
          const showChildren = subtaskMode === "expanded" || (subtaskMode === "collapsed" && expandedRows.has(task.id));
          return (
            <Fragment key={task.id}>
              <TaskRow
                task={task}
                onOpen={onOpen}
                childCount={subtaskMode !== "separate" ? children?.length : undefined}
                childrenExpanded={showChildren}
                onToggleChildren={subtaskMode === "collapsed" ? () => toggleRow(task.id) : undefined}
                subtaskOfLabel={parentLabel}
              />
              {showChildren &&
                children?.map((child) => <TaskRow key={child.id} task={child} onOpen={onOpen} indent />)}
            </Fragment>
          );
        })}

      {!collapsed && group.rows.length === 0 && (
        <TableRow>
          <TableCell colSpan={COLUMN_COUNT} className="py-4 text-center text-xs text-muted-foreground">
            Nenhuma tarefa neste grupo.
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

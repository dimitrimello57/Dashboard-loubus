"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import { Task } from "@/lib/types";
import { TableRow, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/ui/avatar";
import { clientById } from "@/lib/mock-data/clients";
import { projectById } from "@/lib/mock-data/projects";
import { userById } from "@/lib/mock-data/users";
import { tagById } from "@/lib/mock-data/tags";
import { formatDate, isOverdue, cn } from "@/lib/utils";
import { PRIORITY_LABEL, STATUS_LABEL } from "@/lib/constants";

/**
 * Uma linha da List View. Reaproveitada tanto para tarefas de nível
 * top quanto para subtarefas (indentadas ou como linha independente com
 * `subtaskOfLabel`) — ver components/tasks/TaskGroup.tsx.
 */
export function TaskRow({
  task,
  onOpen,
  indent = false,
  childCount,
  childrenExpanded = false,
  onToggleChildren,
  subtaskOfLabel,
}: {
  task: Task;
  onOpen: (id: string) => void;
  indent?: boolean;
  childCount?: number;
  childrenExpanded?: boolean;
  onToggleChildren?: () => void;
  subtaskOfLabel?: string;
}) {
  const client = clientById(task.clientId);
  const project = projectById(task.projectId);
  const overdue = isOverdue(task.deadline) && task.status !== "concluido";

  return (
    <TableRow className="cursor-pointer" onClick={() => onOpen(task.id)}>
      <TableCell className="max-w-[280px]">
        <div className={cn("flex flex-col gap-0.5", indent && "pl-6")}>
          <div className="flex items-center gap-1.5">
            {indent && <span className="text-muted-foreground">└</span>}
            {typeof childCount === "number" && childCount > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleChildren?.();
                }}
                className="shrink-0 rounded-sm text-muted-foreground hover:text-foreground"
              >
                {childrenExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              </button>
            )}
            <span className="truncate text-sm font-medium">
              <span className="font-mono text-xs text-muted-foreground">{task.autoCode} · </span>
              {task.title}
            </span>
            {typeof childCount === "number" && childCount > 0 && (
              <Badge variant="outline" className="shrink-0 text-[10px]">
                {childCount} subtarefas
              </Badge>
            )}
          </div>
          {subtaskOfLabel && <span className="truncate pl-5 text-[11px] text-muted-foreground">Subtarefa de: {subtaskOfLabel}</span>}
        </div>
      </TableCell>
      <TableCell>
        <div className="flex -space-x-1.5">
          {task.assigneeIds.length === 0 && <span className="text-xs text-muted-foreground">—</span>}
          {task.assigneeIds.map((id) => {
            const u = userById(id);
            if (!u) return null;
            return <UserAvatar key={id} name={u.name} color={u.avatarColor} className="h-6 w-6 border-2 border-card" />;
          })}
        </div>
      </TableCell>
      <TableCell>
        {task.deadline ? (
          <Badge variant={overdue ? "destructive" : "outline"}>{formatDate(task.deadline)}</Badge>
        ) : (
          <span className="text-xs text-muted-foreground">Sem prazo</span>
        )}
      </TableCell>
      <TableCell>
        <Badge variant={task.priority === "urgente" ? "destructive" : "default"}>{PRIORITY_LABEL[task.priority]}</Badge>
      </TableCell>
      <TableCell>
        <Badge variant="outline">{STATUS_LABEL[task.status]}</Badge>
      </TableCell>
      <TableCell className="max-w-[140px] truncate">{client?.name}</TableCell>
      <TableCell className="max-w-[160px] truncate text-muted-foreground">{project?.name}</TableCell>
      <TableCell>
        <div className="flex max-w-[160px] flex-wrap gap-1">
          {task.tags.slice(0, 2).map((tagId) => {
            const tag = tagById(tagId);
            return tag ? (
              <Badge key={tagId} className="text-[10px]">
                {tag.label}
              </Badge>
            ) : null;
          })}
        </div>
      </TableCell>
    </TableRow>
  );
}

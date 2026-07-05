"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { AlertTriangle, Link2 } from "lucide-react";
import { Task } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/ui/avatar";
import { clientById } from "@/lib/mock-data/clients";
import { userById } from "@/lib/mock-data/users";
import { tagById } from "@/lib/mock-data/tags";
import { formatDate, isOverdue, isValidDeliveryLink, cn } from "@/lib/utils";
import { isBriefingComplete } from "@/lib/business-rules";
import { PRIORITY_LABEL } from "@/lib/constants";

const PRIORITY_DOT: Record<Task["priority"], string> = {
  baixa: "bg-muted-foreground/40",
  media: "bg-primary/60",
  alta: "bg-warning",
  urgente: "bg-destructive",
};

export function TaskCard({ task, onOpen }: { task: Task; onOpen: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task.id });
  const client = clientById(task.clientId);
  const overdue = isOverdue(task.deadline) && task.status !== "concluido";
  const briefingComplete = isBriefingComplete(task);

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{ transform: CSS.Translate.toString(transform) }}
      onClick={() => onOpen(task.id)}
      className={cn(
        "flex cursor-pointer flex-col gap-2 rounded-md border border-border bg-card p-3 text-left shadow-card transition-shadow hover:shadow-popover",
        isDragging && "opacity-50"
      )}
    >
      <div className="flex items-center gap-1.5">
        <span className={cn("h-1.5 w-1.5 rounded-full", PRIORITY_DOT[task.priority])} title={PRIORITY_LABEL[task.priority]} />
        <span className="font-mono text-[11px] text-muted-foreground">{task.autoCode}</span>
        {!briefingComplete && (
          <AlertTriangle className="ml-auto h-3.5 w-3.5 text-warning" aria-label="Briefing incompleto" />
        )}
      </div>
      <p className="text-sm font-medium leading-snug">{task.title}</p>
      <div className="flex items-center gap-1.5">
        <Badge variant="outline" className="max-w-[65%] truncate">
          {client?.name}
        </Badge>
        {isValidDeliveryLink(task.deliveryLink) && <Link2 className="h-3 w-3 text-success" />}
      </div>
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.tags.slice(0, 3).map((tagId) => {
            const tag = tagById(tagId);
            if (!tag) return null;
            return (
              <Badge key={tagId} variant="default" className="text-[10px]">
                {tag.label}
              </Badge>
            );
          })}
        </div>
      )}
      <div className="flex items-center justify-between">
        <div className="flex -space-x-1.5">
          {task.assigneeIds.slice(0, 3).map((id) => {
            const u = userById(id);
            if (!u) return null;
            return (
              <UserAvatar key={id} name={u.name} color={u.avatarColor} className="h-6 w-6 border-2 border-card" />
            );
          })}
        </div>
        {task.deadline && (
          <Badge variant={overdue ? "destructive" : "outline"}>{formatDate(task.deadline)}</Badge>
        )}
      </div>
    </div>
  );
}

"use client";

import { useDroppable } from "@dnd-kit/core";
import { Task, TaskStatus } from "@/lib/types";
import { TaskCard } from "./TaskCard";
import { STATUS_LABEL } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function KanbanColumn({
  status,
  tasks,
  onOpen,
}: {
  status: TaskStatus;
  tasks: Task[];
  onOpen: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div className="flex w-72 shrink-0 flex-col rounded-lg bg-muted/40">
      <div className="flex items-center gap-2 px-3 py-2.5">
        <span className="text-sm font-semibold">{STATUS_LABEL[status]}</span>
        <span className="rounded-full bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">{tasks.length}</span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "flex flex-1 flex-col gap-2 overflow-y-auto scrollbar-thin p-2 pt-0 transition-colors",
          isOver && "bg-primary/5 ring-1 ring-inset ring-primary/30"
        )}
        style={{ minHeight: 120 }}
      >
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onOpen={onOpen} />
        ))}
        {tasks.length === 0 && (
          <div className="flex flex-1 items-center justify-center rounded-md border border-dashed border-border py-6 text-xs text-muted-foreground">
            Nenhuma tarefa
          </div>
        )}
      </div>
    </div>
  );
}

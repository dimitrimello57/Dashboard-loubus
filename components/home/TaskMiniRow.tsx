"use client";

import { useRouter } from "next/navigation";
import { Task } from "@/lib/types";
import { clientById } from "@/lib/mock-data/clients";
import { formatDate, isOverdue } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { PRIORITY_LABEL } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function TaskMiniRow({ task, subtitle }: { task: Task; subtitle?: string }) {
  const router = useRouter();
  const client = clientById(task.clientId);
  const overdue = isOverdue(task.deadline) && task.status !== "concluido";

  return (
    <button
      onClick={() => router.push(`/projetos?task=${task.id}`)}
      className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left hover:bg-muted"
    >
      <span className="font-mono text-[11px] text-muted-foreground">{task.autoCode}</span>
      <span className="min-w-0 flex-1 truncate text-sm">{task.title}</span>
      <span className="hidden shrink-0 truncate text-xs text-muted-foreground sm:block">
        {subtitle ?? client?.name}
      </span>
      {task.deadline && (
        <Badge variant={overdue ? "destructive" : "outline"} className="shrink-0">
          {formatDate(task.deadline)}
        </Badge>
      )}
      <Badge variant={task.priority === "urgente" ? "destructive" : "outline"} className="hidden shrink-0 md:inline-flex">
        {PRIORITY_LABEL[task.priority]}
      </Badge>
    </button>
  );
}

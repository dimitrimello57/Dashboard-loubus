"use client";

import { History } from "lucide-react";
import { Task } from "@/lib/types";
import { useData } from "@/lib/store/data-context";
import { logsForTask } from "@/lib/mock-data/comments-log";
import { userById } from "@/lib/mock-data/users";
import { ACTIVITY_LABEL, STATUS_LABEL } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";
import { UserAvatar } from "@/components/ui/avatar";

export function HistoricoTab({ task }: { task: Task }) {
  const { logs } = useData();
  const taskLogs = [...logsForTask(task.id), ...logs.filter((l) => l.taskId === task.id)]
    .filter((l, i, arr) => arr.findIndex((x) => x.id === l.id) === i)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  if (taskLogs.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">Sem histórico registrado ainda.</p>;
  }

  return (
    <ol className="flex flex-col gap-3">
      {taskLogs.map((log) => {
        const user = userById(log.userId);
        return (
          <li key={log.id} className="flex gap-2.5">
            <UserAvatar name={user?.name ?? "?"} color={user?.avatarColor} className="mt-0.5 h-7 w-7" />
            <div className="flex flex-col">
              <span className="text-sm">
                <span className="font-medium">{user?.name}</span> {ACTIVITY_LABEL[log.action]}
                {log.action === "status_alterado" && log.oldValue && log.newValue && (
                  <>
                    {" "}
                    de <span className="font-medium">{STATUS_LABEL[log.oldValue as Task["status"]]}</span> para{" "}
                    <span className="font-medium">{STATUS_LABEL[log.newValue as Task["status"]]}</span>
                  </>
                )}
                {log.action === "link_entrega_adicionado" && log.newValue && (
                  <>
                    {": "}
                    <a href={log.newValue} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                      {log.newValue}
                    </a>
                  </>
                )}
                {log.action === "alteracao_solicitada" && log.newValue && <>: {log.newValue}</>}
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <History className="h-3 w-3" /> {formatDateTime(log.createdAt)}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

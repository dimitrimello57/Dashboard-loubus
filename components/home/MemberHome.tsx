"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { TaskMiniRow } from "./TaskMiniRow";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { isOverdue, timeAgo } from "@/lib/utils";
import { missingBriefingReasons } from "@/lib/business-rules";
import { clientById } from "@/lib/mock-data/clients";
import { userById } from "@/lib/mock-data/users";
import { taskById } from "@/lib/mock-data/tasks";
import { ACTIVITY_LABEL } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Sun, Bell, Link2Off, FolderOpen } from "lucide-react";
import { differenceInCalendarDays, parseISO } from "date-fns";

export function MemberHome() {
  const { tasks, logs } = useData();
  const { currentUser } = useAuth();
  if (!currentUser) return null;

  const myTasks = useMemo(
    () => tasks.filter((t) => t.assigneeIds.includes(currentUser.id) && t.status !== "concluido"),
    [tasks, currentUser]
  );

  const overdue = myTasks.filter((t) => isOverdue(t.deadline));
  const dueToday = myTasks.filter(
    (t) => t.deadline && differenceInCalendarDays(parseISO(t.deadline), new Date()) === 0
  );
  const upcoming = myTasks.filter(
    (t) => t.deadline && differenceInCalendarDays(parseISO(t.deadline), new Date()) > 0 && differenceInCalendarDays(parseISO(t.deadline), new Date()) <= 7
  );

  const myLogs = useMemo(
    () =>
      [...logs]
        .filter((l) => {
          const task = taskById(l.taskId);
          if (!task) return false;
          const involved = task.assigneeIds.includes(currentUser.id) || task.createdBy === currentUser.id;
          return involved && ["comentario", "alteracao_solicitada", "aprovada_internamente", "revisao_solicitada"].includes(l.action);
        })
        .reverse()
        .slice(0, 6),
    [logs, currentUser]
  );

  const involvedClientIds = useMemo(
    () => Array.from(new Set(tasks.filter((t) => t.assigneeIds.includes(currentUser.id)).map((t) => t.clientId))),
    [tasks, currentUser]
  );

  const blocked = useMemo(
    () => myTasks.map((t) => ({ task: t, reasons: missingBriefingReasons(t) })).filter((x) => x.reasons.length > 0),
    [myTasks]
  );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sun className="h-4 w-4 text-warning" /> Foco do Dia
          </CardTitle>
          <CardDescription>Suas tarefas com vencimento hoje, atrasadas e próximas entregas.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Section title={`Atrasadas (${overdue.length})`} empty="Nenhuma tarefa atrasada.">
            {overdue.map((t) => (
              <TaskMiniRow key={t.id} task={t} />
            ))}
          </Section>
          <Section title={`Vencem hoje (${dueToday.length})`} empty="Nada para hoje.">
            {dueToday.map((t) => (
              <TaskMiniRow key={t.id} task={t} />
            ))}
          </Section>
          <Section title={`Próximos 7 dias (${upcoming.length})`} empty="Sem entregas próximas.">
            {upcoming.map((t) => (
              <TaskMiniRow key={t.id} task={t} />
            ))}
          </Section>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" /> Atualizações
          </CardTitle>
          <CardDescription>Comentários, aprovações e alterações solicitadas.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          {myLogs.length === 0 && <p className="px-2 py-4 text-center text-sm text-muted-foreground">Sem novidades por enquanto.</p>}
          {myLogs.map((l) => {
            const task = taskById(l.taskId);
            const user = userById(l.userId);
            return (
              <div key={l.id} className="flex flex-col gap-0.5 rounded-md px-2 py-2 hover:bg-muted">
                <span className="text-sm">
                  <span className="font-medium">{user?.name}</span> {ACTIVITY_LABEL[l.action]}{" "}
                  <span className="text-muted-foreground">em {task?.autoCode}</span>
                </span>
                <span className="truncate text-xs text-muted-foreground">{task?.title}</span>
                <span className="text-[11px] text-muted-foreground">{timeAgo(l.createdAt)}</span>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="h-4 w-4 text-success" /> Acesso Rápido
          </CardTitle>
          <CardDescription>Repositórios de Drive dos clientes em que você está envolvido.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          {involvedClientIds.length === 0 && (
            <p className="px-2 py-4 text-center text-sm text-muted-foreground">Nenhum cliente atribuído a você ainda.</p>
          )}
          {involvedClientIds.map((id) => {
            const client = clientById(id);
            if (!client) return null;
            return (
              <a
                key={id}
                href={client.driveUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted"
              >
                <span className="flex-1 truncate">{client.name}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              </a>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link2Off className="h-4 w-4 text-destructive" /> Minhas Pendências
          </CardTitle>
          <CardDescription>Demandas bloqueadas por falta de briefing, link ou responsável.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          {blocked.length === 0 && <p className="px-2 py-4 text-center text-sm text-muted-foreground">Nenhuma pendência bloqueando suas entregas.</p>}
          {blocked.map(({ task, reasons }) => (
            <div key={task.id} className="rounded-md px-2 py-2 hover:bg-muted">
              <TaskMiniRow task={task} />
              <div className="ml-2 flex flex-wrap gap-1 pb-1 pl-6">
                {reasons.map((r) => (
                  <Badge key={r} variant="warning">
                    {r}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function Section({ title, empty, children }: { title: string; empty: string; children: React.ReactNode }) {
  const hasChildren = Array.isArray(children) ? children.length > 0 : Boolean(children);
  return (
    <div>
      <p className="mb-1 px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
      {hasChildren ? children : <p className="px-2 py-1 text-sm text-muted-foreground">{empty}</p>}
    </div>
  );
}

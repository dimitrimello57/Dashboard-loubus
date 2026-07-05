"use client";

import { useMemo } from "react";
import { eachDayOfInterval, endOfWeek, format, isSameDay, isToday, parseISO, startOfWeek } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Task } from "@/lib/types";
import { TaskMiniRow } from "@/components/home/TaskMiniRow";
import { cn } from "@/lib/utils";

export function MyWeekView({ tasks, onOpen }: { tasks: Task[]; onOpen: (id: string) => void }) {
  const days = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 });
    const end = endOfWeek(new Date(), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, []);

  return (
    <div className="flex flex-1 gap-3 overflow-x-auto scrollbar-thin p-4">
      {days.map((day) => {
        const dayTasks = tasks.filter((t) => t.deadline && isSameDay(parseISO(t.deadline), day));
        return (
          <div
            key={day.toISOString()}
            className={cn("flex w-56 shrink-0 flex-col rounded-lg bg-muted/40", isToday(day) && "ring-1 ring-primary/40")}
          >
            <div className="px-3 py-2.5">
              <p className="text-sm font-semibold capitalize">{format(day, "EEEE", { locale: ptBR })}</p>
              <p className="text-xs text-muted-foreground">{format(day, "dd/MM")}</p>
            </div>
            <div className="flex flex-1 flex-col gap-1 overflow-y-auto scrollbar-thin px-1 pb-2">
              {dayTasks.length === 0 && (
                <p className="px-2 py-3 text-center text-xs text-muted-foreground">Sem entregas</p>
              )}
              {dayTasks.map((t) => (
                // eslint-disable-next-line react/jsx-key
                <div key={t.id} onClick={() => onOpen(t.id)}>
                  <TaskMiniRow task={t} />
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

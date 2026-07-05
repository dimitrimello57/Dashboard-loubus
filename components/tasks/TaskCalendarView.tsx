"use client";

import { useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Task } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function TaskCalendarView({ tasks, onOpen }: { tasks: Task[]; onOpen: (id: string) => void }) {
  const [cursor, setCursor] = useState(new Date());

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  const tasksByDay = (day: Date) => tasks.filter((t) => t.deadline && isSameDay(parseISO(t.deadline), day));

  return (
    <div className="flex flex-1 flex-col overflow-y-auto scrollbar-thin p-4">
      <div className="mb-3 flex items-center gap-2">
        <Button variant="outline" size="icon" onClick={() => setCursor((c) => subMonths(c, 1))}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="w-40 text-center text-sm font-semibold capitalize">
          {format(cursor, "MMMM yyyy", { locale: ptBR })}
        </span>
        <Button variant="outline" size="icon" onClick={() => setCursor((c) => addMonths(c, 1))}>
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setCursor(new Date())}>
          Hoje
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-xs font-medium text-muted-foreground">
        {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => (
          <div key={d} className="px-1 pb-1">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day) => {
          const dayTasks = tasksByDay(day);
          return (
            <div
              key={day.toISOString()}
              className={cn(
                "flex min-h-[96px] flex-col gap-1 rounded-md border border-border p-1.5",
                !isSameMonth(day, cursor) && "opacity-40",
                isToday(day) && "border-primary/60 bg-primary/5"
              )}
            >
              <span className="text-xs text-muted-foreground">{format(day, "d")}</span>
              <div className="flex flex-col gap-1 overflow-y-auto scrollbar-thin">
                {dayTasks.slice(0, 3).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => onOpen(t.id)}
                    className="truncate rounded bg-muted px-1 py-0.5 text-left text-[11px] hover:bg-accent"
                    title={t.title}
                  >
                    {t.autoCode}
                  </button>
                ))}
                {dayTasks.length > 3 && <Badge variant="outline">+{dayTasks.length - 3}</Badge>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

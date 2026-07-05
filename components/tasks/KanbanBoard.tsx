"use client";

import { DndContext, DragEndEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { Task, TaskStatus } from "@/lib/types";
import { KanbanColumn } from "./KanbanColumn";
import { STATUS_ORDER } from "@/lib/constants";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { useToast } from "@/components/ui/toast";

export function KanbanBoard({ tasks, onOpen }: { tasks: Task[]; onOpen: (id: string) => void }) {
  const { moveTaskStatus } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const columns = STATUS_ORDER.map((status) => ({
    status,
    tasks: tasks.filter((t) => t.status === status),
  }));

  const handleDragEnd = (event: DragEndEvent) => {
    if (!currentUser) return;
    const { active, over } = event;
    if (!over) return;
    const taskId = String(active.id);
    const nextStatus = over.id as TaskStatus;
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === nextStatus) return;

    const check = moveTaskStatus(taskId, nextStatus, currentUser.id);
    if (!check.allowed && check.message) {
      showToast(check.message, "error");
    }
  };

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="flex flex-1 gap-3 overflow-x-auto scrollbar-thin p-4">
        {columns.map((col) => (
          <KanbanColumn key={col.status} status={col.status} tasks={col.tasks} onOpen={onOpen} />
        ))}
      </div>
    </DndContext>
  );
}

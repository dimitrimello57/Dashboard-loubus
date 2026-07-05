"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { Task } from "@/lib/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { useToast } from "@/components/ui/toast";
import { PRIORITY_LABEL, PRIORITY_ORDER, STATUS_LABEL, STATUS_ORDER } from "@/lib/constants";
import { tagById } from "@/lib/mock-data/tags";
import { clientById } from "@/lib/mock-data/clients";
import { canTransitionStatus } from "@/lib/business-rules";

const COCA_OPTIONS = [
  { value: "captura", label: "Captura" },
  { value: "oferta", label: "Oferta" },
  { value: "conversao", label: "Conversão" },
  { value: "retencao", label: "Retenção" },
];

export function DetalhesTab({ task, parent, subtasks }: { task: Task; parent?: Task; subtasks: Task[] }) {
  const { users, tags, updateTask, moveTaskStatus } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [newChecklistItem, setNewChecklistItem] = useState("");

  if (!currentUser) return null;
  const client = clientById(task.clientId);

  const handleStatusChange = (next: string) => {
    const check = moveTaskStatus(task.id, next as Task["status"], currentUser.id);
    if (!check.allowed && check.message) {
      showToast(check.message, "error");
    }
  };

  const preflight = (next: string) => canTransitionStatus(task, next as Task["status"]);

  const toggleAssignee = (userId: string) => {
    const next = task.assigneeIds.includes(userId)
      ? task.assigneeIds.filter((id) => id !== userId)
      : [...task.assigneeIds, userId];
    updateTask(task.id, { assigneeIds: next }, currentUser.id);
  };

  const addChecklistItem = () => {
    if (!newChecklistItem.trim()) return;
    updateTask(
      task.id,
      { checklist: [...task.checklist, { id: `chk-${Date.now()}`, label: newChecklistItem.trim(), done: false }] },
      currentUser.id
    );
    setNewChecklistItem("");
  };

  const toggleChecklistItem = (id: string) => {
    updateTask(
      task.id,
      { checklist: task.checklist.map((c) => (c.id === id ? { ...c, done: !c.done } : c)) },
      currentUser.id
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label>Título</Label>
          <Input
            defaultValue={task.title}
            onBlur={(e) => {
              if (e.target.value !== task.title) updateTask(task.id, { title: e.target.value }, currentUser.id);
            }}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Cliente</Label>
          <Input value={client?.name ?? ""} disabled />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label>Status</Label>
          <Select value={task.status} onValueChange={handleStatusChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_ORDER.map((s) => {
                const check = preflight(s);
                return (
                  <SelectItem key={s} value={s} disabled={!check.allowed && s !== task.status}>
                    {STATUS_LABEL[s]} {!check.allowed && s !== task.status ? "🔒" : ""}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Prioridade</Label>
          <Select
            value={task.priority}
            onValueChange={(v) => updateTask(task.id, { priority: v as Task["priority"] }, currentUser.id)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRIORITY_ORDER.map((p) => (
                <SelectItem key={p} value={p}>
                  {PRIORITY_LABEL[p]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label>Data de início</Label>
          <Input
            type="date"
            defaultValue={task.startDate ?? ""}
            onChange={(e) => updateTask(task.id, { startDate: e.target.value }, currentUser.id)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Deadline</Label>
          <Input
            type="date"
            defaultValue={task.deadline ?? ""}
            onChange={(e) => updateTask(task.id, { deadline: e.target.value }, currentUser.id)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Pilar metodológico (COCA)</Label>
        <Select
          value={task.cocaTag ?? "none"}
          onValueChange={(v) => updateTask(task.id, { cocaTag: v === "none" ? undefined : (v as Task["cocaTag"]) }, currentUser.id)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Nenhum" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Nenhum</SelectItem>
            {COCA_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Responsáveis</Label>
        <div className="flex flex-wrap gap-2">
          {users.map((u) => (
            <label key={u.id} className="flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs">
              <Checkbox checked={task.assigneeIds.includes(u.id)} onCheckedChange={() => toggleAssignee(u.id)} />
              {u.name}
            </label>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Tags</Label>
        <div className="flex flex-wrap gap-1.5">
          {task.tags.map((tagId) => {
            const tag = tagById(tagId);
            if (!tag) return null;
            return (
              <Badge key={tagId} variant="outline">
                {tag.label}
              </Badge>
            );
          })}
          {task.tags.length === 0 && <span className="text-xs text-muted-foreground">Nenhuma tag aplicada.</span>}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Checklist</Label>
        <div className="flex flex-col gap-1">
          {task.checklist.map((c) => (
            <label key={c.id} className="flex items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-muted">
              <Checkbox checked={c.done} onCheckedChange={() => toggleChecklistItem(c.id)} />
              <span className={c.done ? "text-muted-foreground line-through" : ""}>{c.label}</span>
            </label>
          ))}
        </div>
        <div className="flex gap-1.5">
          <Input
            value={newChecklistItem}
            onChange={(e) => setNewChecklistItem(e.target.value)}
            placeholder="Novo item do checklist"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addChecklistItem();
              }
            }}
          />
          <Button type="button" variant="outline" size="icon" onClick={addChecklistItem}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {(parent || subtasks.length > 0) && (
        <div className="flex flex-col gap-1.5">
          <Label>Dependências</Label>
          {parent && (
            <button
              onClick={() => router.push(`/projetos?task=${parent.id}`)}
              className="flex items-center gap-2 rounded-md border border-border px-2 py-1.5 text-left text-sm hover:bg-muted"
            >
              <Badge variant="outline">Tarefa mãe</Badge>
              <span className="truncate">
                {parent.autoCode} · {parent.title}
              </span>
            </button>
          )}
          {subtasks.map((s) => (
            <button
              key={s.id}
              onClick={() => router.push(`/projetos?task=${s.id}`)}
              className="flex items-center gap-2 rounded-md border border-border px-2 py-1.5 text-left text-sm hover:bg-muted"
            >
              <Badge variant="outline">Subtarefa</Badge>
              <span className="truncate">
                {s.autoCode} · {s.title}
              </span>
              <Badge className="ml-auto shrink-0">{STATUS_LABEL[s.status]}</Badge>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

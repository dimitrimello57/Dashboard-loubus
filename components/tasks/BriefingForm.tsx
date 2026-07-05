"use client";

import { Task, TaskBriefing } from "@/lib/types";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ListEditor } from "@/components/ui/list-editor";
import { OUTPUT_FORMAT_OPTIONS, CHANNEL_OPTIONS, VISUAL_DIRECTION_OPTIONS } from "@/lib/constants";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";

function CheckboxGrid({
  options,
  selected,
  onToggle,
}: {
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
      {options.map((opt) => (
        <label key={opt} className="flex items-center gap-1.5 rounded-md border border-border px-2 py-1.5 text-xs">
          <Checkbox checked={selected.includes(opt)} onCheckedChange={() => onToggle(opt)} />
          {opt}
        </label>
      ))}
    </div>
  );
}

export function BriefingForm({ task }: { task: Task }) {
  const { updateTask } = useData();
  const { currentUser } = useAuth();

  const patch = (fields: Partial<TaskBriefing>) => {
    if (!currentUser) return;
    updateTask(task.id, { briefing: { ...task.briefing, ...fields } }, currentUser.id);
  };

  const toggle = (field: keyof TaskBriefing, value: string) => {
    const current = task.briefing[field] as string[];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    patch({ [field]: next } as Partial<TaskBriefing>);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <Label>Objetivo da peça</Label>
        <Textarea
          rows={2}
          placeholder="O que essa entrega precisa resolver?"
          value={task.briefing.objective}
          onChange={(e) => patch({ objective: e.target.value })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Formato de saída</Label>
        <CheckboxGrid
          options={OUTPUT_FORMAT_OPTIONS}
          selected={task.briefing.outputFormats}
          onToggle={(v) => toggle("outputFormats", v)}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Canal</Label>
        <CheckboxGrid options={CHANNEL_OPTIONS} selected={task.briefing.channels} onToggle={(v) => toggle("channels", v)} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Copy ou texto da arte</Label>
        <Textarea
          rows={3}
          placeholder="Texto exato que deve entrar na imagem"
          value={task.briefing.copyText}
          onChange={(e) => patch({ copyText: e.target.value })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Direção visual</Label>
        <CheckboxGrid
          options={VISUAL_DIRECTION_OPTIONS}
          selected={task.briefing.visualDirection}
          onToggle={(v) => toggle("visualDirection", v)}
        />
      </div>

      <ListEditor
        label="Referências visuais (links)"
        placeholder="https://behance.net/..."
        values={task.briefing.references}
        onChange={(v) => patch({ references: v })}
      />

      <ListEditor
        label="Requisitos críticos"
        placeholder="Ex.: Sem emojis, sem travessões..."
        values={task.briefing.criticalRequirements}
        onChange={(v) => patch({ criticalRequirements: v })}
      />
    </div>
  );
}

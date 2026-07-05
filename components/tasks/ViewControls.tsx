"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { GroupByOption, SortDirection, SubtaskDisplayMode } from "@/lib/types";
import { GROUP_BY_OPTIONS } from "@/lib/constants";
import { SubtaskDisplayModeSelector } from "./SubtaskDisplayModeSelector";

export interface ListViewSettings {
  groupBy: GroupByOption;
  sortDirection: SortDirection;
  subtaskDisplayMode: SubtaskDisplayMode;
}

/**
 * Controles de visualização da List View — só mudam como os dados aparecem,
 * nunca os dados em si. Fica separado da barra de Filtros Rápidos (que
 * decide QUAIS tarefas aparecem), ver app/(app)/projetos/page.tsx.
 */
export function ViewControls({
  settings,
  onChange,
}: {
  settings: ListViewSettings;
  onChange: (patch: Partial<ListViewSettings>) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-border bg-muted/30 px-4 py-2.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Visualização</span>

      <div className="flex items-center gap-1.5">
        <span className="text-xs text-muted-foreground">Agrupar por:</span>
        <Select value={settings.groupBy} onValueChange={(v) => onChange({ groupBy: v as GroupByOption })}>
          <SelectTrigger className="h-8 w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {GROUP_BY_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-xs text-muted-foreground">Ordem:</span>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => onChange({ sortDirection: settings.sortDirection === "asc" ? "desc" : "asc" })}
          title={settings.sortDirection === "asc" ? "Crescente" : "Decrescente"}
        >
          {settings.sortDirection === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
        </Button>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-xs text-muted-foreground">Mostrar subtarefas:</span>
        <SubtaskDisplayModeSelector
          value={settings.subtaskDisplayMode}
          onChange={(v) => onChange({ subtaskDisplayMode: v })}
        />
      </div>
    </div>
  );
}

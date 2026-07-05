"use client";

import { ChevronsDownUp, ListTree, Split } from "lucide-react";
import { cn } from "@/lib/utils";
import { SubtaskDisplayMode } from "@/lib/types";
import { SUBTASK_DISPLAY_OPTIONS } from "@/lib/constants";

const ICON: Record<SubtaskDisplayMode, typeof ChevronsDownUp> = {
  collapsed: ChevronsDownUp,
  expanded: ListTree,
  separate: Split,
};

export function SubtaskDisplayModeSelector({
  value,
  onChange,
}: {
  value: SubtaskDisplayMode;
  onChange: (v: SubtaskDisplayMode) => void;
}) {
  return (
    <div className="inline-flex rounded-md border border-border p-0.5">
      {SUBTASK_DISPLAY_OPTIONS.map((opt) => {
        const Icon = ICON[opt.value];
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={cn(
              "flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-xs font-medium transition-colors",
              active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

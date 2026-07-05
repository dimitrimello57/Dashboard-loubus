"use client";

import { LayoutGrid, BarChart3, Rows3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { HomeViewMode } from "@/lib/constants";

const OPTIONS: { value: HomeViewMode; label: string; icon: typeof LayoutGrid }[] = [
  { value: "cards", label: "Cards", icon: LayoutGrid },
  { value: "graficos", label: "Gráficos", icon: BarChart3 },
  { value: "misto", label: "Misto", icon: Rows3 },
];

export function HomeViewToggle({ value, onChange }: { value: HomeViewMode; onChange: (v: HomeViewMode) => void }) {
  return (
    <div className="inline-flex rounded-md border border-border p-0.5">
      {OPTIONS.map((opt) => {
        const Icon = opt.icon;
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

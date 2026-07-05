"use client";

import { QUICK_FILTERS, QuickFilter } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function QuickFilters({
  active,
  onChange,
}: {
  active: QuickFilter | null;
  onChange: (filter: QuickFilter | null) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {QUICK_FILTERS.map((f) => (
        <button
          key={f}
          onClick={() => onChange(active === f ? null : f)}
          className={cn(
            "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
            active === f
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          {f}
        </button>
      ))}
    </div>
  );
}

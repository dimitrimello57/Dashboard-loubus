"use client";

import { ChevronRight } from "lucide-react";
import { Fragment } from "react";

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav className="flex min-w-0 items-center gap-1.5 text-sm">
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <Fragment key={i}>
            {item.onClick && !isLast ? (
              <button
                onClick={item.onClick}
                className="truncate text-muted-foreground hover:text-foreground"
              >
                {item.label}
              </button>
            ) : (
              <span className={isLast ? "truncate font-medium text-foreground" : "truncate text-muted-foreground"}>
                {item.label}
              </span>
            )}
            {!isLast && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />}
          </Fragment>
        );
      })}
    </nav>
  );
}

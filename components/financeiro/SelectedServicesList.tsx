"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Service } from "@/lib/types";

export interface SelectedServiceLine {
  serviceId: string;
  quantity: number;
}

export function SelectedServicesList({
  lines,
  services,
  onChangeQuantity,
  onRemove,
}: {
  lines: SelectedServiceLine[];
  services: Service[];
  onChangeQuantity: (serviceId: string, quantity: number) => void;
  onRemove: (serviceId: string) => void;
}) {
  if (lines.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">Nenhum serviço selecionado ainda.</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      {lines.map((line) => {
        const service = services.find((s) => s.id === line.serviceId);
        if (!service) return null;
        return (
          <div key={line.serviceId} className="flex items-center gap-2 rounded-md border border-border px-3 py-2">
            <span className="flex-1 truncate text-sm">{service.name}</span>
            <Input
              type="number"
              min={1}
              value={line.quantity}
              onChange={(e) => onChangeQuantity(line.serviceId, Math.max(1, Number(e.target.value)))}
              className="w-20"
            />
            <Button size="sm" variant="ghost" onClick={() => onRemove(line.serviceId)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        );
      })}
    </div>
  );
}

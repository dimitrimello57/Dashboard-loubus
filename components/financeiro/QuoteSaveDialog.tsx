"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { useToast } from "@/components/ui/toast";
import { serviceUnitBaseCost } from "@/lib/pricing";
import { Client, ComplexityLevel, Service, UrgencyLevel } from "@/lib/types";
import { SelectedServiceLine } from "./SelectedServicesList";

export function QuoteSaveDialog({
  client,
  lines,
  services,
  complexity,
  urgency,
  desiredMargin,
  discount,
  onSaved,
}: {
  client: Client | null;
  lines: SelectedServiceLine[];
  services: Service[];
  complexity: ComplexityLevel;
  urgency: UrgencyLevel;
  desiredMargin: number;
  discount: number;
  onSaved: () => void;
}) {
  const [open, setOpen] = useState(false);
  const { createQuote } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const disabled = !client || lines.length === 0;

  const save = () => {
    if (!client || !currentUser || lines.length === 0) return;
    const items = lines
      .map((line) => {
        const service = services.find((s) => s.id === line.serviceId);
        if (!service) return null;
        return { serviceId: service.id, serviceName: service.name, quantity: line.quantity, unitBaseCost: serviceUnitBaseCost(service) };
      })
      .filter((i): i is NonNullable<typeof i> => i !== null);

    createQuote({ clientId: client.id, items, complexity, urgency, desiredMargin, discount, createdBy: currentUser.id });
    showToast(`Orçamento salvo como rascunho para ${client.name}.`, "success");
    setOpen(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button disabled={disabled}>
          <Save className="h-4 w-4" />
          Salvar como orçamento
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Salvar orçamento</DialogTitle>
          <DialogDescription>
            Cria um orçamento em rascunho para {client?.name}. Você poderá enviar e acompanhar o status na aba Orçamentos.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={save}>
            Confirmar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

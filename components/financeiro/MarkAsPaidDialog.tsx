"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Client, ClientBillingRecord } from "@/lib/types";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { useToast } from "@/components/ui/toast";

export function MarkAsPaidDialog({
  client,
  record,
  onClose,
}: {
  client: Client | null;
  record: ClientBillingRecord | null;
  onClose: () => void;
}) {
  const { markBillingReceived } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [paidAt, setPaidAt] = useState("");

  useEffect(() => {
    if (record) setPaidAt(new Date().toISOString().slice(0, 10));
  }, [record]);

  const confirm = () => {
    if (!client || !record || !currentUser || !paidAt) return;
    markBillingReceived(record.id, currentUser.id, new Date(`${paidAt}T12:00:00`).toISOString());
    showToast(`Cobrança de ${client.name} marcada como recebida.`, "success");
    onClose();
  };

  return (
    <Dialog open={Boolean(client && record)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Marcar como recebido</DialogTitle>
          <DialogDescription>
            Confirme a data em que o pagamento de {client?.name} foi efetivamente recebido.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="paidAt">Data de recebimento</Label>
          <Input id="paidAt" type="date" value={paidAt} onChange={(e) => setPaidAt(e.target.value)} />
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="button" onClick={confirm} disabled={!paidAt}>
            <CheckCircle2 className="h-4 w-4" />
            Confirmar recebimento
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

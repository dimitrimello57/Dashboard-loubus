"use client";

import { useEffect, useState } from "react";
import { Copy } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Client, ClientBillingRecord } from "@/lib/types";
import { buildReminderMessage } from "@/lib/billing";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { useToast } from "@/components/ui/toast";

export function ReminderModal({
  client,
  record,
  onClose,
}: {
  client: Client | null;
  record: ClientBillingRecord | null;
  onClose: () => void;
}) {
  const { generateReminder } = useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (client && record) setMessage(buildReminderMessage(client, record));
  }, [client, record]);

  const copyAndRegister = async () => {
    if (!client || !record || !currentUser) return;
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      // clipboard indisponível (ex.: contexto não seguro) — segue registrando o lembrete mesmo assim.
    }
    generateReminder(record.id, currentUser.id, message);
    showToast(`Lembrete de ${client.name} copiado e registrado.`, "success");
    onClose();
  };

  return (
    <Dialog open={Boolean(client && record)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Gerar lembrete de pagamento</DialogTitle>
          <DialogDescription>
            Sem envio automático nesta fase — copie a mensagem abaixo e envie manualmente (WhatsApp, e-mail...).
            Ao copiar, o lembrete fica registrado no histórico da cobrança.
          </DialogDescription>
        </DialogHeader>

        <Textarea rows={10} value={message} onChange={(e) => setMessage(e.target.value)} className="font-mono text-xs" />

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="button" onClick={copyAndRegister}>
            <Copy className="h-4 w-4" />
            Copiar mensagem
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

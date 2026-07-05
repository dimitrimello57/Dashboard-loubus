"use client";

import { MessageSquareText } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useData } from "@/lib/store/data-context";
import { userById } from "@/lib/mock-data/users";
import { formatDateTime } from "@/lib/utils";
import { Client, ClientBillingRecord } from "@/lib/types";

export function BillingHistory({
  client,
  record,
  onClose,
}: {
  client: Client | null;
  record: ClientBillingRecord | null;
  onClose: () => void;
}) {
  const { billingReminderLogs } = useData();
  const logs = record ? billingReminderLogs.filter((l) => l.billingRecordId === record.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : [];

  return (
    <Dialog open={Boolean(client && record)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Histórico de lembretes — {client?.name}</DialogTitle>
          <DialogDescription>Todos os lembretes gerados para esta cobrança, mais recentes primeiro.</DialogDescription>
        </DialogHeader>

        <div className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto scrollbar-thin">
          {logs.map((l) => {
            const user = userById(l.userId);
            return (
              <div key={l.id} className="rounded-md border border-border p-3 text-sm">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MessageSquareText className="h-3.5 w-3.5" />
                  {formatDateTime(l.createdAt)} · {user?.name ?? "—"}
                </div>
                <p className="whitespace-pre-wrap text-xs text-muted-foreground">{l.message}</p>
              </div>
            );
          })}
          {logs.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">Nenhum lembrete gerado ainda.</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}

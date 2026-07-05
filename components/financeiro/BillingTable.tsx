"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, History, MessageSquareText } from "lucide-react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { can } from "@/lib/permissions";
import { deriveBillingStatus } from "@/lib/billing";
import { BILLING_STATUS_LABEL, BILLING_STATUS_VARIANT } from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/utils";
import { userById } from "@/lib/mock-data/users";
import { Client, ClientBillingRecord } from "@/lib/types";
import { ReminderModal } from "./ReminderModal";
import { MarkAsPaidDialog } from "./MarkAsPaidDialog";
import { BillingHistory } from "./BillingHistory";

export function BillingTable() {
  const { billingRecords, clients } = useData();
  const { currentUser } = useAuth();
  const [showInactive, setShowInactive] = useState(false);
  const [reminderTarget, setReminderTarget] = useState<{ client: Client; record: ClientBillingRecord } | null>(null);
  const [paidTarget, setPaidTarget] = useState<{ client: Client; record: ClientBillingRecord } | null>(null);
  const [historyTarget, setHistoryTarget] = useState<{ client: Client; record: ClientBillingRecord } | null>(null);

  const canManage = Boolean(currentUser && can(currentUser.role, "view_financeiro_geral"));

  const rows = useMemo(() => {
    type Row = { record: ClientBillingRecord; client: Client; status: ReturnType<typeof deriveBillingStatus> };
    return billingRecords
      .map((record): Row | null => {
        const client = clients.find((c) => c.id === record.clientId);
        if (!client) return null;
        return { record, client, status: deriveBillingStatus(record, client) };
      })
      .filter((row): row is Row => row !== null)
      .filter((row) => showInactive || (row.client.commercialStatus !== "pausado" && row.client.commercialStatus !== "cancelado"))
      .sort((a, b) => a.record.dueDate.localeCompare(b.record.dueDate));
  }, [billingRecords, clients, showInactive]);

  const hiddenCount = billingRecords.filter((r) => {
    const client = clients.find((c) => c.id === r.clientId);
    return client && (client.commercialStatus === "pausado" || client.commercialStatus === "cancelado");
  }).length;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <Checkbox checked={showInactive} onCheckedChange={(c) => setShowInactive(Boolean(c))} />
          Mostrar pausados/cancelados ({hiddenCount})
        </label>
        <span className="text-xs text-muted-foreground">{rows.length} cobranças</span>
      </div>

      <div className="flex-1 overflow-auto scrollbar-thin">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Valor recorrente</TableHead>
              <TableHead>Dia de pagamento</TableHead>
              <TableHead>Vencimento (mês atual)</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Último lembrete</TableHead>
              <TableHead>Data de recebimento</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ record, client, status }) => {
              const isSettled = status === "recebido" || status === "pausado" || status === "cancelado";
              const reminderUser = record.reminderGeneratedBy ? userById(record.reminderGeneratedBy) : undefined;
              return (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">{client.name}</TableCell>
                  <TableCell>R$ {record.amount.toLocaleString("pt-BR")}</TableCell>
                  <TableCell className="text-muted-foreground">{record.billingDay}</TableCell>
                  <TableCell>{formatDate(record.dueDate)}</TableCell>
                  <TableCell>
                    <Badge variant={BILLING_STATUS_VARIANT[status]}>{BILLING_STATUS_LABEL[status]}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {record.reminderGeneratedAt ? (
                      <>
                        {formatDateTime(record.reminderGeneratedAt)}
                        {reminderUser && <> · {reminderUser.name}</>}
                      </>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {record.paidAt ? formatDate(record.paidAt) : "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1.5">
                      {canManage && !isSettled && (
                        <>
                          <Button size="sm" variant="outline" onClick={() => setPaidTarget({ client, record })}>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Marcar recebido
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setReminderTarget({ client, record })}>
                            <MessageSquareText className="h-3.5 w-3.5" />
                            Gerar lembrete
                          </Button>
                        </>
                      )}
                      {record.reminderGeneratedAt && (
                        <Button size="sm" variant="outline" onClick={() => setHistoryTarget({ client, record })}>
                          <History className="h-3.5 w-3.5" />
                          Histórico
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-sm text-muted-foreground">
                  Nenhuma cobrança para exibir.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <ReminderModal
        client={reminderTarget?.client ?? null}
        record={reminderTarget?.record ?? null}
        onClose={() => setReminderTarget(null)}
      />
      <MarkAsPaidDialog
        client={paidTarget?.client ?? null}
        record={paidTarget?.record ?? null}
        onClose={() => setPaidTarget(null)}
      />
      <BillingHistory
        client={historyTarget?.client ?? null}
        record={historyTarget?.record ?? null}
        onClose={() => setHistoryTarget(null)}
      />
    </div>
  );
}

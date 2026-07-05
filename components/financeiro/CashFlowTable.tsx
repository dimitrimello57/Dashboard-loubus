"use client";

import { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { can } from "@/lib/permissions";
import { CASH_FLOW_CATEGORY_LABEL, CASH_FLOW_STATUS_LABEL } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { currentReferenceMonth } from "@/lib/billing";
import { CashFlowSummary } from "./CashFlowSummary";
import { CashFlowForm } from "./CashFlowForm";

export function CashFlowTable() {
  const { cashFlowEntries, clients } = useData();
  const { currentUser } = useAuth();
  const canManage = Boolean(currentUser && can(currentUser.role, "view_financeiro_geral"));
  const referenceMonth = currentReferenceMonth();

  const monthEntries = useMemo(() => cashFlowEntries.filter((e) => e.date.startsWith(referenceMonth)), [cashFlowEntries, referenceMonth]);
  const sorted = useMemo(() => [...monthEntries].sort((a, b) => b.date.localeCompare(a.date)), [monthEntries]);

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-y-auto scrollbar-thin p-4">
      <CashFlowSummary entries={monthEntries} />

      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{sorted.length} lançamentos em {referenceMonth}</span>
        {canManage && <CashFlowForm />}
      </div>

      <div className="overflow-auto scrollbar-thin rounded-md border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((entry) => {
              const client = entry.clientId ? clients.find((c) => c.id === entry.clientId) : undefined;
              return (
                <TableRow key={entry.id}>
                  <TableCell>{formatDate(entry.date)}</TableCell>
                  <TableCell className={entry.type === "entrada" ? "text-success" : "text-destructive"}>
                    {entry.type === "entrada" ? "+ Entrada" : "− Saída"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{CASH_FLOW_CATEGORY_LABEL[entry.category]}</TableCell>
                  <TableCell className="text-muted-foreground">{client?.name ?? "—"}</TableCell>
                  <TableCell className="max-w-[220px] truncate text-muted-foreground">{entry.description ?? "—"}</TableCell>
                  <TableCell>R$ {entry.amount.toLocaleString("pt-BR")}</TableCell>
                  <TableCell>
                    <Badge variant={entry.status === "realizado" ? "success" : "outline"}>{CASH_FLOW_STATUS_LABEL[entry.status]}</Badge>
                  </TableCell>
                  <TableCell>
                    {canManage && entry.status === "previsto" && <MarkRealizadoButton entryId={entry.id} />}
                  </TableCell>
                </TableRow>
              );
            })}
            {sorted.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-sm text-muted-foreground">
                  Nenhum lançamento neste mês.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function MarkRealizadoButton({ entryId }: { entryId: string }) {
  const { markCashFlowRealized } = useData();
  return (
    <Button size="sm" variant="outline" onClick={() => markCashFlowRealized(entryId)}>
      <CheckCircle2 className="h-3.5 w-3.5" />
      Marcar realizado
    </Button>
  );
}

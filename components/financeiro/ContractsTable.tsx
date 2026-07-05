"use client";

import { useMemo, useState } from "react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { can } from "@/lib/permissions";
import { CONTRACT_STATUS_LABEL, CONTRACT_STATUS_ORDER } from "@/lib/constants";
import { formatDate, cn } from "@/lib/utils";
import { Contract } from "@/lib/types";
import { ContractStatusBadge } from "./ContractStatusBadge";
import { ContractDetailsDrawer } from "./ContractDetailsDrawer";
import { ContractForm } from "./ContractForm";

export function ContractsTable() {
  const { contracts, clients } = useData();
  const { currentUser } = useAuth();
  const [statusFilter, setStatusFilter] = useState<Contract["status"] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const canManage = Boolean(currentUser && can(currentUser.role, "manage_commercial"));

  const filtered = useMemo(() => {
    const sorted = [...contracts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return statusFilter ? sorted.filter((c) => c.status === statusFilter) : sorted;
  }, [contracts, statusFilter]);

  // Resolvido a cada render a partir do array ao vivo de useData() — nunca
  // guardamos o objeto Contract selecionado em si no state, senão ações
  // sequenciais no drawer (gerar PDF -> enviar -> assinar) ficariam presas no
  // snapshot do momento do clique.
  const selected = selectedId ? contracts.find((c) => c.id === selectedId) ?? null : null;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <div className="flex flex-wrap gap-1.5">
          {CONTRACT_STATUS_ORDER.map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter((f) => (f === status ? null : status))}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs font-medium",
                statusFilter === status ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:bg-muted"
              )}
            >
              {CONTRACT_STATUS_LABEL[status]}
            </button>
          ))}
        </div>
        <span className="ml-auto text-xs text-muted-foreground">{filtered.length} contratos</span>
        {canManage && <ContractForm />}
      </div>

      <div className="flex-1 overflow-auto scrollbar-thin">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Valor mensal</TableHead>
              <TableHead>Início</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((contract) => {
              const client = clients.find((c) => c.id === contract.clientId);
              return (
                <TableRow key={contract.id} className="cursor-pointer" onClick={() => setSelectedId(contract.id)}>
                  <TableCell className="font-medium">{client?.name ?? "—"}</TableCell>
                  <TableCell>R$ {contract.monthlyValue.toLocaleString("pt-BR")}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(contract.startDate)}</TableCell>
                  <TableCell>
                    <ContractStatusBadge status={contract.status} />
                  </TableCell>
                </TableRow>
              );
            })}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-sm text-muted-foreground">
                  Nenhum contrato encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <ContractDetailsDrawer contract={selected} onClose={() => setSelectedId(null)} />
    </div>
  );
}

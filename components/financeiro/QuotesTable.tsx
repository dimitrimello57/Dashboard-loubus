"use client";

import { useMemo, useState } from "react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { useData } from "@/lib/store/data-context";
import { QUOTE_STATUS_LABEL, QUOTE_STATUS_ORDER } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { ServiceQuote } from "@/lib/types";
import { QuoteStatusBadge } from "./QuoteStatusBadge";
import { QuoteDetailsDrawer } from "./QuoteDetailsDrawer";

export function QuotesTable() {
  const { quotes, clients } = useData();
  const [statusFilter, setStatusFilter] = useState<ServiceQuote["status"] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const sorted = [...quotes].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return statusFilter ? sorted.filter((q) => q.status === statusFilter) : sorted;
  }, [quotes, statusFilter]);

  // Resolvido do array ao vivo (ver mesmo comentário em ContractsTable.tsx).
  const selected = selectedId ? quotes.find((q) => q.id === selectedId) ?? null : null;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <div className="flex flex-wrap gap-1.5">
          {QUOTE_STATUS_ORDER.map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter((f) => (f === status ? null : status))}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs font-medium",
                statusFilter === status ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:bg-muted"
              )}
            >
              {QUOTE_STATUS_LABEL[status]}
            </button>
          ))}
        </div>
        <span className="ml-auto text-xs text-muted-foreground">{filtered.length} orçamentos</span>
      </div>

      <div className="flex-1 overflow-auto scrollbar-thin">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Itens</TableHead>
              <TableHead>Valor final</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Criado em</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((quote) => {
              const client = clients.find((c) => c.id === quote.clientId);
              return (
                <TableRow key={quote.id} className="cursor-pointer" onClick={() => setSelectedId(quote.id)}>
                  <TableCell className="font-medium">{client?.name ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{quote.items.length} serviço(s)</TableCell>
                  <TableCell>R$ {quote.finalPrice.toLocaleString("pt-BR")}</TableCell>
                  <TableCell>
                    <QuoteStatusBadge status={quote.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(quote.createdAt)}</TableCell>
                </TableRow>
              );
            })}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                  Nenhum orçamento encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <QuoteDetailsDrawer quote={selected} onClose={() => setSelectedId(null)} />
    </div>
  );
}

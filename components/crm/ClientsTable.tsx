"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Client, ClientCommercialStatus } from "@/lib/types";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { userById } from "@/lib/mock-data/users";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/store/auth-context";
import { canManageClient } from "@/lib/permissions";
import { COMMERCIAL_STATUS_LABEL, COMMERCIAL_STATUS_ORDER, COMMERCIAL_STATUS_VARIANT } from "@/lib/constants";
import { NewClientModal } from "./NewClientModal";

export function ClientsTable({ clients }: { clients: Client[] }) {
  const router = useRouter();
  const { currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [churnFilter, setChurnFilter] = useState<ClientCommercialStatus | null>(null);

  const filtered = useMemo(() => {
    let result = clients;
    if (churnFilter) result = result.filter((c) => c.commercialStatus === churnFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((c) => c.name.toLowerCase().includes(q) || c.segment.toLowerCase().includes(q));
    }
    return result;
  }, [clients, churnFilter, search]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar cliente..." className="max-w-xs" />
        <div className="flex flex-wrap gap-1.5">
          {COMMERCIAL_STATUS_ORDER.map((status) => (
            <button
              key={status}
              onClick={() => setChurnFilter((f) => (f === status ? null : status))}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs font-medium",
                churnFilter === status ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:bg-muted"
              )}
            >
              {COMMERCIAL_STATUS_LABEL[status]}
            </button>
          ))}
        </div>
        <span className="ml-auto text-xs text-muted-foreground">{filtered.length} clientes</span>
        {currentUser && canManageClient(currentUser.role) && <NewClientModal />}
      </div>

      <div className="flex-1 overflow-auto scrollbar-thin">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome fantasia</TableHead>
              <TableHead>Segmento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Decisor</TableHead>
              <TableHead>Cidade/UF</TableHead>
              <TableHead>Fee mensal</TableHead>
              <TableHead>Vencimento do contrato</TableHead>
              <TableHead>Responsável interno</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((client) => (
              <TableRow key={client.id} className="cursor-pointer" onClick={() => router.push(`/crm/${client.id}`)}>
                <TableCell className="font-medium">{client.name}</TableCell>
                <TableCell className="max-w-[200px] truncate text-muted-foreground">{client.segment}</TableCell>
                <TableCell>
                  <Badge variant={COMMERCIAL_STATUS_VARIANT[client.commercialStatus]}>
                    {COMMERCIAL_STATUS_LABEL[client.commercialStatus]}
                  </Badge>
                </TableCell>
                <TableCell className="max-w-[160px] truncate">{client.decisionMaker}</TableCell>
                <TableCell>
                  {client.city}/{client.state}
                </TableCell>
                <TableCell>R$ {client.monthlyFee.toLocaleString("pt-BR")}</TableCell>
                <TableCell>{formatDate(client.contractEndDate)}</TableCell>
                <TableCell>{userById(client.internalOwnerId)?.name}</TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-sm text-muted-foreground">
                  Nenhum cliente encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

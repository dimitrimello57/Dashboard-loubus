"use client";

import { useMemo, useState } from "react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { can } from "@/lib/permissions";
import { SERVICE_CATEGORY_LABEL } from "@/lib/constants";
import { Service } from "@/lib/types";
import { ServiceForm } from "./ServiceForm";
import { ServiceDetailsDrawer } from "./ServiceDetailsDrawer";

export function ServicesTable() {
  const { services } = useData();
  const { currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const canManage = Boolean(currentUser && can(currentUser.role, "manage_commercial"));
  const showCosts = Boolean(currentUser && can(currentUser.role, "view_internal_costs"));

  const filtered = useMemo(() => {
    if (!search.trim()) return services;
    const q = search.toLowerCase();
    return services.filter((s) => s.name.toLowerCase().includes(q));
  }, [services, search]);

  // Resolvido do array ao vivo (ver mesmo comentário em ContractsTable.tsx).
  const selected = selectedId ? services.find((s) => s.id === selectedId) ?? null : null;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar serviço..." className="max-w-xs" />
        <span className="ml-auto text-xs text-muted-foreground">{filtered.length} serviços</span>
        {canManage && <ServiceForm />}
      </div>

      <div className="flex-1 overflow-auto scrollbar-thin">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Horas est.</TableHead>
              {showCosts && <TableHead>Custo base</TableHead>}
              <TableHead>Preço sugerido</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((service) => (
              <TableRow key={service.id} className="cursor-pointer" onClick={() => setSelectedId(service.id)}>
                <TableCell className="font-medium">{service.name}</TableCell>
                <TableCell className="text-muted-foreground">{SERVICE_CATEGORY_LABEL[service.category]}</TableCell>
                <TableCell>{service.estimatedHours}h</TableCell>
                {showCosts && (
                  <TableCell>
                    R${" "}
                    {(
                      service.estimatedHours * service.internalHourlyCost +
                      service.toolCost +
                      service.aiCost +
                      service.freelancerCost
                    ).toLocaleString("pt-BR")}
                  </TableCell>
                )}
                <TableCell>R$ {service.suggestedPrice.toLocaleString("pt-BR")}</TableCell>
                <TableCell>
                  <Badge variant={service.active ? "success" : "default"}>{service.active ? "Ativo" : "Inativo"}</Badge>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={showCosts ? 6 : 5} className="py-10 text-center text-sm text-muted-foreground">
                  Nenhum serviço encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <ServiceDetailsDrawer service={selected} onClose={() => setSelectedId(null)} />
    </div>
  );
}

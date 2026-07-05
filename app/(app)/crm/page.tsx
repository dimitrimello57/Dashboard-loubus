"use client";

import { Topbar } from "@/components/layout/Topbar";
import { ClientsTable } from "@/components/crm/ClientsTable";
import { RequireCrmAccess } from "@/components/layout/RequireCrmAccess";
import { useData } from "@/lib/store/data-context";

export default function CrmPage() {
  const { clients } = useData();

  return (
    <RequireCrmAccess>
      <Topbar breadcrumbs={[{ label: "CRM de Clientes" }]} />
      <ClientsTable clients={clients} />
    </RequireCrmAccess>
  );
}

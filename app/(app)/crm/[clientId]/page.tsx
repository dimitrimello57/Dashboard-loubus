"use client";

import { useRouter } from "next/navigation";
import { Topbar } from "@/components/layout/Topbar";
import { ClientProfile } from "@/components/crm/ClientProfile";
import { RequireCrmAccess } from "@/components/layout/RequireCrmAccess";
import { useData } from "@/lib/store/data-context";

export default function ClientDetailPage({ params }: { params: { clientId: string } }) {
  const { clients } = useData();
  const router = useRouter();
  const client = clients.find((c) => c.id === params.clientId);

  if (!client) {
    return (
      <RequireCrmAccess>
        <Topbar breadcrumbs={[{ label: "CRM de Clientes", onClick: () => router.push("/crm") }, { label: "Não encontrado" }]} />
        <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">Cliente não encontrado.</div>
      </RequireCrmAccess>
    );
  }

  return (
    <RequireCrmAccess>
      <Topbar
        breadcrumbs={[
          { label: "CRM de Clientes", onClick: () => router.push("/crm") },
          { label: client.name },
        ]}
      />
      <ClientProfile client={client} />
    </RequireCrmAccess>
  );
}

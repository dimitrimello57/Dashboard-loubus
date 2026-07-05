"use client";

import { Topbar } from "@/components/layout/Topbar";
import { PhaseTwoStub } from "@/components/layout/PhaseTwoStub";

export default function ConfiguracoesPage() {
  return (
    <>
      <Topbar breadcrumbs={[{ label: "Configurações" }]} />
      <PhaseTwoStub
        title="Configurações"
        items={[
          "Gestão de usuários, cargos e permissões",
          "Gestão de tags, status e templates de briefing",
          "Gestão de clientes (cadastro completo)",
          "Preferências de tema, notificações e integrações",
        ]}
      />
    </>
  );
}

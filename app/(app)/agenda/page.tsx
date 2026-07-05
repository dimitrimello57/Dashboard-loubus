"use client";

import { Topbar } from "@/components/layout/Topbar";
import { PhaseTwoStub } from "@/components/layout/PhaseTwoStub";

export default function AgendaPage() {
  return (
    <>
      <Topbar breadcrumbs={[{ label: "Agenda" }]} />
      <PhaseTwoStub
        title="Agenda"
        items={[
          "Integração com o Google Calendar corporativo da Loubus",
          "Reuniões de briefing, alinhamentos semanais e datas de gravação",
          "Vencimentos de contrato e datas de faturamento",
          "Filtros por cliente, usuário e tipo de evento",
        ]}
      />
    </>
  );
}

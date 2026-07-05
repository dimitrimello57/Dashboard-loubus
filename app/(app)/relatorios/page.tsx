"use client";

import { Topbar } from "@/components/layout/Topbar";
import { PhaseTwoStub } from "@/components/layout/PhaseTwoStub";

export default function RelatoriosPage() {
  return (
    <>
      <Topbar breadcrumbs={[{ label: "Relatórios" }]} />
      <PhaseTwoStub
        title="Relatórios"
        items={[
          "Relatórios de produtividade por designer/copywriter",
          "Relatórios de volume de entregas por cliente",
          "Exportação de indicadores da operação",
        ]}
      />
    </>
  );
}

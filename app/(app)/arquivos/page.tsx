"use client";

import { Topbar } from "@/components/layout/Topbar";
import { PhaseTwoStub } from "@/components/layout/PhaseTwoStub";

export default function ArquivosPage() {
  return (
    <>
      <Topbar breadcrumbs={[{ label: "Arquivos e Repositórios" }]} />
      <PhaseTwoStub
        title="Arquivos e Repositórios"
        items={[
          "Central de pastas de Drive por cliente",
          "Anexos consolidados de todas as tarefas",
          "Integrações futuras: Canva, Figma",
        ]}
      />
    </>
  );
}

import { ContractTemplate } from "@/lib/types";

// Conteúdo com placeholders {{variavel}} — preenchidos na geração do PDF
// (ver components/contracts/ContractPdf.tsx). Nunca cláusulas geradas por IA.
export const contractTemplates: ContractTemplate[] = [
  {
    id: "tpl-padrao",
    name: "Contrato de Prestação de Serviços — Padrão Loubus",
    content: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE MARKETING E COMUNICAÇÃO

CONTRATANTE: {{clientLegalName}}, inscrita no CNPJ {{clientCnpj}}, com sede em {{clientCity}}/{{clientState}}, doravante denominada CONTRATANTE.

CONTRATADA: Loubus BR Comunicação Ltda., doravante denominada CONTRATADA.

OBJETO: prestação de serviços de marketing e comunicação digital, incluindo os serviços descritos no Anexo I deste contrato.

VALOR: R$ {{monthlyValue}} mensais, com vencimento todo dia {{billingDay}} de cada mês.

VIGÊNCIA: início em {{startDate}}, com renovação automática salvo manifestação em contrário de qualquer das partes.

CONDIÇÕES GERAIS: reajuste anual conforme índice acordado entre as partes; rescisão mediante aviso prévio de 30 dias; entregas conforme cronograma definido em briefing.

E por estarem justas e contratadas, firmam o presente instrumento.

{{clientCity}}, {{signatureDate}}.

_______________________________________
{{clientLegalName}} — CONTRATANTE

_______________________________________
Loubus BR Comunicação Ltda. — CONTRATADA`,
    createdAt: "2024-01-05T09:00:00.000Z",
    updatedAt: "2024-01-05T09:00:00.000Z",
  },
];

export const contractTemplateById = (id: string) => contractTemplates.find((t) => t.id === id);

// Preenchimento de {{variavel}} do ContractTemplate.content — nunca cláusulas
// jurídicas geradas por IA, só substituição de texto estático já revisado.
import { formatDate } from "@/lib/utils";
import { Client, Contract, ContractTemplate } from "@/lib/types";

export function fillContractTemplate(template: ContractTemplate, contract: Contract, client: Client): string {
  const vars: Record<string, string> = {
    clientLegalName: client.legalName,
    clientCnpj: client.cnpj,
    clientCity: client.city,
    clientState: client.state,
    monthlyValue: contract.monthlyValue.toLocaleString("pt-BR"),
    billingDay: String(contract.billingDay),
    startDate: formatDate(contract.startDate),
    signatureDate: formatDate(new Date().toISOString().slice(0, 10)),
  };
  return template.content.replace(/\{\{(\w+)\}\}/g, (match, key: string) => vars[key] ?? match);
}

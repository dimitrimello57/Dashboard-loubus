"use client";

import { useState } from "react";
import { Download, FileText, Link2, Send, Signature } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useData } from "@/lib/store/data-context";
import { useAuth } from "@/lib/store/auth-context";
import { useToast } from "@/components/ui/toast";
import { can } from "@/lib/permissions";
import { CONTRACT_ACTIVITY_LABEL } from "@/lib/constants";
import { userById } from "@/lib/mock-data/users";
import { formatDate, formatDateTime } from "@/lib/utils";
import { fillContractTemplate } from "@/lib/contracts";
import { Contract } from "@/lib/types";
import { ContractStatusBadge } from "./ContractStatusBadge";
import { ContractPreview } from "./ContractPreview";

export function ContractDetailsDrawer({ contract, onClose }: { contract: Contract | null; onClose: () => void }) {
  const { clients, contractTemplates, contractActivityLogs, markContractPdfGenerated, markContractSent, attachSignedContract, markContractSigned } =
    useData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [signedUrl, setSignedUrl] = useState("");
  const [generating, setGenerating] = useState(false);
  const canManage = Boolean(currentUser && can(currentUser.role, "manage_commercial"));

  const client = contract ? clients.find((c) => c.id === contract.clientId) : undefined;
  const template = contract ? contractTemplates.find((t) => t.id === contract.templateId) : undefined;
  const logs = contract
    ? contractActivityLogs.filter((l) => l.contractId === contract.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    : [];

  const generatePdf = async () => {
    if (!contract || !client || !template || !currentUser) return;
    setGenerating(true);
    try {
      const { pdf } = await import("@react-pdf/renderer");
      const { ContractPdf } = await import("@/components/contracts/ContractPdf");
      const content = fillContractTemplate(template, contract, client);
      const blob = await pdf(<ContractPdf content={content} />).toBlob();
      const url = URL.createObjectURL(blob);
      markContractPdfGenerated(contract.id, url, currentUser.id);
      showToast("PDF do contrato gerado.", "success");
    } catch {
      showToast("Não foi possível gerar o PDF agora.", "error");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Sheet open={Boolean(contract)} onOpenChange={(o) => !o && onClose()}>
      <SheetContent>
        {contract && client && template && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-2">
                <SheetTitle>Contrato — {client.name}</SheetTitle>
                <ContractStatusBadge status={contract.status} />
              </div>
              <SheetDescription>
                R$ {contract.monthlyValue.toLocaleString("pt-BR")}/mês · vencimento dia {contract.billingDay} · início {formatDate(contract.startDate)}
              </SheetDescription>
            </SheetHeader>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto scrollbar-thin p-6">
              <ContractPreview content={fillContractTemplate(template, contract, client)} />

              {canManage && (
                <div className="flex flex-col gap-2 border-t border-border pt-3">
                  {!contract.pdfUrl && (
                    <Button size="sm" onClick={generatePdf} disabled={generating}>
                      <FileText className="h-3.5 w-3.5" />
                      {generating ? "Gerando PDF..." : "Gerar PDF"}
                    </Button>
                  )}
                  {contract.pdfUrl && (
                    <a href={contract.pdfUrl} target="_blank" rel="noreferrer" download={`contrato-${client.name}.pdf`}>
                      <Button size="sm" variant="outline" type="button">
                        <Download className="h-3.5 w-3.5" />
                        Baixar PDF
                      </Button>
                    </a>
                  )}

                  {contract.pdfUrl && contract.status === "gerado" && (
                    <Button
                      size="sm"
                      onClick={() => {
                        if (!currentUser) return;
                        markContractSent(contract.id, currentUser.id);
                        showToast(`Contrato marcado como enviado. ${client.name} está aguardando assinatura.`, "success");
                      }}
                    >
                      <Send className="h-3.5 w-3.5" />
                      Marcar como enviado
                    </Button>
                  )}

                  {contract.status === "aguardando_assinatura" && !contract.signedFileUrl && (
                    <div className="flex items-end gap-2">
                      <div className="flex flex-1 flex-col gap-1.5">
                        <Input placeholder="Link do arquivo assinado (Drive)..." value={signedUrl} onChange={(e) => setSignedUrl(e.target.value)} />
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!signedUrl}
                        onClick={() => {
                          if (!currentUser || !signedUrl) return;
                          attachSignedContract(contract.id, signedUrl, currentUser.id);
                          showToast("Arquivo assinado anexado.", "success");
                        }}
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        Anexar
                      </Button>
                    </div>
                  )}

                  {contract.status === "aguardando_assinatura" && contract.signedFileUrl && (
                    <Button
                      size="sm"
                      onClick={() => {
                        if (!currentUser) return;
                        markContractSigned(contract.id, currentUser.id);
                        showToast(`Contrato assinado. ${client.name} agora está Ativo.`, "success");
                      }}
                    >
                      <Signature className="h-3.5 w-3.5" />
                      Marcar como assinado
                    </Button>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-1.5 border-t border-border pt-3">
                <p className="text-xs font-medium text-muted-foreground">Histórico</p>
                {logs.map((log) => {
                  const user = userById(log.userId);
                  return (
                    <p key={log.id} className="text-xs text-muted-foreground">
                      {formatDateTime(log.createdAt)} · {user?.name ?? "—"} {CONTRACT_ACTIVITY_LABEL[log.action]}
                    </p>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
